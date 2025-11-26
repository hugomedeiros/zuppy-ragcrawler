import { db } from '../db/client';
import { embeddings, pages, websites } from '../db/schema';
import { sql, desc, eq, and, inArray } from 'drizzle-orm';
import { generateEmbedding, streamRAGResponse } from '../ai/gemini';

export interface SearchResult {
    pageId: string;
    pageUrl: string;
    pageTitle: string | null;
    websiteName: string;
    content: string;
    similarity: number;
}

/**
 * Perform vector similarity search
 */
export async function vectorSearch(
    query: string,
    options: {
        limit?: number;
        threshold?: number;
        websiteIds?: string[];
    } = {}
): Promise<SearchResult[]> {
    const { limit = 10, threshold = 0.5, websiteIds } = options;

    try {
        // Generate embedding for the query
        console.log('Generating query embedding...');
        const queryEmbedding = await generateEmbedding(query);

        // Build the similarity search query
        const embeddingVector = `[${queryEmbedding.join(',')}]`;

        // Vector similarity search with cosine distance
        const conditions = websiteIds
            ? and(
                sql`1 - (${embeddings.embedding} <=> ${embeddingVector}::vector) > ${threshold}`,
                inArray(pages.websiteId, websiteIds)
            )
            : sql`1 - (${embeddings.embedding} <=> ${embeddingVector}::vector) > ${threshold}`;

        const results = await db
            .select({
                pageId: pages.id,
                pageUrl: pages.url,
                pageTitle: pages.title,
                websiteName: websites.name,
                content: embeddings.content,
                similarity: sql<number>`1 - (${embeddings.embedding} <=> ${embeddingVector}::vector)`,
            })
            .from(embeddings)
            .innerJoin(pages, eq(embeddings.pageId, pages.id))
            .innerJoin(websites, eq(pages.websiteId, websites.id))
            .where(conditions)
            .orderBy(
                desc(sql`1 - (${embeddings.embedding} <=> ${embeddingVector}::vector)`)
            )
            .limit(limit);

        console.log(`Found ${results.length} relevant results`);
        return results;
    } catch (error) {
        console.error('Error performing vector search:', error);
        throw error;
    }
}

/**
 * Query the RAG system with streaming response
 */
export async function queryRAG(
    query: string,
    options: {
        limit?: number;
        threshold?: number;
        websiteIds?: string[];
    } = {}
) {
    try {
        // Get relevant context from vector search
        const searchResults = await vectorSearch(query, options);

        if (searchResults.length === 0) {
            throw new Error('No relevant context found for this query');
        }

        // Prepare context with source attribution
        const context = searchResults.map(
            (result, idx) =>
                `[Source ${idx + 1}: ${result.pageTitle || 'Untitled'} - ${result.pageUrl}]\n${result.content}`
        );

        // Stream AI response
        const response = await streamRAGResponse(query, context);

        return {
            response,
            sources: searchResults.map((r) => ({
                url: r.pageUrl,
                title: r.pageTitle,
                website: r.websiteName,
                similarity: r.similarity,
            })),
        };
    } catch (error) {
        console.error('Error querying RAG system:', error);
        throw error;
    }
}

/**
 * Get similar pages based on content
 */
export async function findSimilarPages(
    pageId: string,
    limit: number = 5
): Promise<SearchResult[]> {
    try {
        // Get the first embedding for this page
        const [refEmbedding] = await db
            .select()
            .from(embeddings)
            .where(eq(embeddings.pageId, pageId))
            .limit(1);

        if (!refEmbedding || !refEmbedding.embedding) {
            return [];
        }

        // Find similar pages
        const results = await db
            .select({
                pageId: pages.id,
                pageUrl: pages.url,
                pageTitle: pages.title,
                websiteName: websites.name,
                content: embeddings.content,
                similarity: sql<number>`1 - (${embeddings.embedding} <=> ${refEmbedding.embedding}::vector)`,
            })
            .from(embeddings)
            .innerJoin(pages, eq(embeddings.pageId, pages.id))
            .innerJoin(websites, eq(pages.websiteId, websites.id))
            .where(sql`${embeddings.pageId} != ${pageId}`)
            .orderBy(
                desc(sql`1 - (${embeddings.embedding} <=> ${refEmbedding.embedding}::vector)`)
            )
            .limit(limit);

        return results;
    } catch (error) {
        console.error('Error finding similar pages:', error);
        throw error;
    }
}
