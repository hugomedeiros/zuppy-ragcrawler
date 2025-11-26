import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { websites } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';
import { crawlWebsite } from '@/lib/scraper/firecrawl';
import { processBatch } from '@/lib/scraper/processor';

// POST /api/websites/[id]/scrape - Trigger scraping for a website
export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get website configuration
        const [website] = await db
            .select()
            .from(websites)
            .where(eq(websites.id, params.id))
            .limit(1);

        if (!website) {
            return NextResponse.json({ error: 'Website not found' }, { status: 404 });
        }

        // Update status to crawling
        await db
            .update(websites)
            .set({ status: 'crawling', errorMessage: null })
            .where(eq(websites.id, params.id));

        // Start crawling (this will run in the background)
        // In production, you'd want to use a job queue like BullMQ or Inngest
        crawlAndProcess(params.id, website).catch((error) => {
            console.error('Background crawl error:', error);
        });

        return NextResponse.json({
            message: 'Scraping started',
            websiteId: params.id,
        });
    } catch (error) {
        console.error('Error starting scrape:', error);
        return NextResponse.json(
            { error: 'Failed to start scraping' },
            { status: 500 }
        );
    }
}

// Background job to crawl and process
async function crawlAndProcess(websiteId: string, website: any) {
    try {
        console.log(`Starting crawl for ${website.url}`);

        const extractionConfig = website.extractionConfig || {};

        // Crawl the website
        const scrapedPages = await crawlWebsite(website.url, {
            limit: extractionConfig.maxPages || 100,
            excludePaths: extractionConfig.excludePatterns,
            includePaths: extractionConfig.includePaths,
            maxDepth: 3,
        });

        console.log(`Crawled ${scrapedPages.length} pages`);

        // Process all pages
        const result = await processBatch(
            websiteId,
            scrapedPages,
            extractionConfig.customPrompt
        );

        console.log(
            `Processing complete. Success: ${result.success.length}, Failed: ${result.failed.length}`
        );

        // Update website status
        await db
            .update(websites)
            .set({
                status: result.failed.length > 0 ? 'error' : 'active',
                lastCrawled: new Date(),
                errorMessage:
                    result.failed.length > 0
                        ? `Failed to process ${result.failed.length} pages`
                        : null,
            })
            .where(eq(websites.id, websiteId));
    } catch (error) {
        console.error('Crawl and process error:', error);

        await db
            .update(websites)
            .set({
                status: 'error',
                errorMessage: error instanceof Error ? error.message : 'Unknown error',
            })
            .where(eq(websites.id, websiteId));
    }
}
