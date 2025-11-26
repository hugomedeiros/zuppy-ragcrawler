import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { pages, websites } from '@/lib/db/schema';
import { eq, desc, and, like, inArray } from 'drizzle-orm';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';

// GET /api/content - List all scraped content with filters
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const websiteId = searchParams.get('websiteId');
        const status = searchParams.get('status');
        const search = searchParams.get('search');
        const limit = parseInt(searchParams.get('limit') || '50');
        const offset = parseInt(searchParams.get('offset') || '0');

        // Build query conditions
        const conditions = [];
        if (websiteId) {
            conditions.push(eq(pages.websiteId, websiteId));
        }
        if (status) {
            conditions.push(eq(pages.status, status));
        }
        if (search) {
            conditions.push(like(pages.title, `%${search}%`));
        }

        const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

        // Get pages with website information
        const results = await db
            .select({
                id: pages.id,
                websiteId: pages.websiteId,
                websiteName: websites.name,
                url: pages.url,
                title: pages.title,
                status: pages.status,
                metadata: pages.metadata,
                crawledAt: pages.crawledAt,
            })
            .from(pages)
            .innerJoin(websites, eq(pages.websiteId, websites.id))
            .where(whereClause)
            .orderBy(desc(pages.crawledAt))
            .limit(limit)
            .offset(offset);

        return NextResponse.json({ pages: results, count: results.length });
    } catch (error) {
        console.error('Error fetching content:', error);
        return NextResponse.json(
            { error: 'Failed to fetch content' },
            { status: 500 }
        );
    }
}

// DELETE /api/content/[id] - Delete a specific page
export async function DELETE(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const pageId = searchParams.get('id');

        if (!pageId) {
            return NextResponse.json({ error: 'Page ID is required' }, { status: 400 });
        }

        await db.delete(pages).where(eq(pages.id, pageId));

        return NextResponse.json({ message: 'Page deleted successfully' });
    } catch (error) {
        console.error('Error deleting page:', error);
        return NextResponse.json(
            { error: 'Failed to delete page' },
            { status: 500 }
        );
    }
}
