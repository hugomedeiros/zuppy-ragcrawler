import { db } from '../db/client';
import { pages, embeddings, websites } from '../db/schema';
import { eq } from 'drizzle-orm';
import { ScrapedPage } from './firecrawl';
import { extractMainContent } from '../ai/gemini';
import { chunkByHeadings } from '../ai/chunking';
import { generateEmbedding } from '../ai/gemini';

/**
 * Process a single scraped page:
 * 1. Store raw content
 * 2. Extract main content with AI
 * 3. Chunk the content
 * 4. Generate embeddings
 * 5. Store everything in database
 */
export async function processScrapedPage(
    websiteId: string,
    scrapedPage: ScrapedPage,
    customPrompt?: string
): Promise<string> {
    try {
        console.log(`Processing page: ${scrapedPage.url}`);

        // 1. Store raw page data
        const [page] = await db
            .insert(pages)
            .values({
                websiteId,
                url: scrapedPage.url,
                title: scrapedPage.title || scrapedPage.metadata?.title,
                rawContent: scrapedPage.content,
                metadata: {
                    contentType: scrapedPage.metadata?.contentType,
                    language: scrapedPage.metadata?.language,
                    wordCount: scrapedPage.content.split(/\s+/).length,
                },
                status: 'pending',
            })
            .returning();

        if (!page) {
            throw new Error('Failed to insert page into database');
        }

        // 2. Extract and clean main content using AI
        console.log('Extracting main content with AI...');
        const processedContent = await extractMainContent(
            scrapedPage.content,
            customPrompt
        );

        // Update page with processed content
        await db
            .update(pages)
            .set({
                processedContent,
                status: 'processed',
            })
            .where(eq(pages.id, page.id));

        // 3. Chunk the content
        console.log('Chunking content...');
        const chunks = chunkByHeadings(processedContent);

        if (chunks.length === 0) {
            console.warn('No chunks generated for page:', scrapedPage.url);
            await db
                .update(pages)
                .set({ status: 'indexed' })
                .where(eq(pages.id, page.id));
            return page.id;
        }

        // 4. Generate embeddings for each chunk
        console.log(`Generating embeddings for ${chunks.length} chunks...`);
        const embeddingData = await Promise.all(
            chunks.map(async (chunk) => {
                const embedding = await generateEmbedding(chunk.content);
                return {
                    pageId: page.id,
                    content: chunk.content,
                    embedding: `[${embedding.join(',')}]`, // PostgreSQL array format
                    chunkIndex: chunk.index.toString(),
                    metadata: chunk.metadata,
                };
            })
        );

        // 5. Store embeddings
        console.log('Storing embeddings...');
        await db.insert(embeddings).values(embeddingData);

        // Mark as fully indexed
        await db
            .update(pages)
            .set({ status: 'indexed' })
            .where(eq(pages.id, page.id));

        console.log(`✓ Successfully processed page: ${scrapedPage.url}`);
        return page.id;
    } catch (error) {
        console.error(`Error processing page ${scrapedPage.url}:`, error);

        // Try to update page with error status if it exists
        try {
            await db
                .update(pages)
                .set({
                    status: 'error',
                    errorMessage: error instanceof Error ? error.message : 'Unknown error',
                })
                .where(eq(pages.url, scrapedPage.url));
        } catch (updateError) {
            console.error('Failed to update page error status:', updateError);
        }

        throw error;
    }
}

/**
 * Process multiple pages in batch
 */
export async function processBatch(
    websiteId: string,
    scrapedPages: ScrapedPage[],
    customPrompt?: string,
    onProgress?: (current: number, total: number) => void
): Promise<{ success: string[]; failed: string[] }> {
    const success: string[] = [];
    const failed: string[] = [];

    for (let i = 0; i < scrapedPages.length; i++) {
        try {
            const pageId = await processScrapedPage(
                websiteId,
                scrapedPages[i],
                customPrompt
            );
            success.push(pageId);

            if (onProgress) {
                onProgress(i + 1, scrapedPages.length);
            }
        } catch (error) {
            console.error(`Failed to process page ${scrapedPages[i].url}:`, error);
            failed.push(scrapedPages[i].url);
        }
    }

    // Update website stats
    await db
        .update(websites)
        .set({
            lastCrawled: new Date(),
            status: failed.length > 0 ? 'error' : 'active',
            errorMessage:
                failed.length > 0
                    ? `Failed to process ${failed.length} pages`
                    : null,
        })
        .where(eq(websites.id, websiteId));

    return { success, failed };
}
