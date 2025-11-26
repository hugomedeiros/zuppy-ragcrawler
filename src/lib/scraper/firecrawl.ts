import FirecrawlApp from '@mendable/firecrawl-js';

if (!process.env.FIRECRAWL_API_KEY) {
    throw new Error('FIRECRAWL_API_KEY is not set');
}

const firecrawl = new FirecrawlApp({ apiKey: process.env.FIRECRAWL_API_KEY });

export interface ScrapeOptions {
    formats?: ('markdown' | 'html' | 'rawHtml')[];
    onlyMainContent?: boolean;
    waitFor?: number;
}

export interface CrawlOptions extends ScrapeOptions {
    maxDepth?: number;
    limit?: number;
    excludePaths?: string[];
    includePaths?: string[];
    allowBackwardLinks?: boolean;
    allowExternalLinks?: boolean;
}

export interface ScrapedPage {
    url: string;
    title?: string;
    content: string;
    markdown?: string;
    html?: string;
    metadata?: {
        title?: string;
        description?: string;
        language?: string;
        sourceURL?: string;
        [key: string]: any;
    };
}

export async function scrapeSinglePage(
    url: string,
    options: ScrapeOptions = {}
): Promise<ScrapedPage> {
    try {
        const result = await firecrawl.scrapeUrl(url, {
            formats: options.formats || ['markdown'],
            onlyMainContent: options.onlyMainContent ?? true,
            waitFor: options.waitFor,
        });

        if (!result.success) {
            throw new Error(`Failed to scrape ${url}: ${result.error || 'Unknown error'}`);
        }

        return {
            url: result.metadata?.sourceURL || url,
            title: result.metadata?.title,
            content: result.markdown || result.html || '',
            markdown: result.markdown,
            html: result.html,
            metadata: result.metadata,
        };
    } catch (error) {
        console.error(`Error scraping ${url}:`, error);
        throw error;
    }
}

export async function crawlWebsite(
    url: string,
    options: CrawlOptions = {}
): Promise<ScrapedPage[]> {
    try {
        const crawlResult = await firecrawl.crawlUrl(url, {
            limit: options.limit || 100,
            maxDepth: options.maxDepth,
            excludePaths: options.excludePaths,
            includePaths: options.includePaths,
            allowBackwardLinks: options.allowBackwardLinks ?? false,
            allowExternalLinks: options.allowExternalLinks ?? false,
            scrapeOptions: {
                formats: options.formats || ['markdown'],
                onlyMainContent: options.onlyMainContent ?? true,
                waitFor: options.waitFor,
            },
        });

        if (!crawlResult.success) {
            throw new Error(`Failed to crawl ${url}: ${crawlResult.error || 'Unknown error'}`);
        }

        const pages: ScrapedPage[] = (crawlResult.data || []).map((page: any) => ({
            url: page.metadata?.sourceURL || page.url,
            title: page.metadata?.title,
            content: page.markdown || page.html || '',
            markdown: page.markdown,
            html: page.html,
            metadata: page.metadata,
        }));

        return pages;
    } catch (error) {
        console.error(`Error crawling ${url}:`, error);
        throw error;
    }
}

// Monitor crawl job status (for async crawling)
export async function checkCrawlStatus(jobId: string) {
    try {
        const status = await firecrawl.checkCrawlStatus(jobId);
        return status;
    } catch (error) {
        console.error(`Error checking crawl status for job ${jobId}:`, error);
        throw error;
    }
}

export default firecrawl;
