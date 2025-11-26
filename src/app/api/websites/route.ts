import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { websites } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';

// GET /api/websites - List all websites for the current user
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userWebsites = await db
            .select()
            .from(websites)
            .orderBy(desc(websites.createdAt));

        return NextResponse.json(userWebsites);
    } catch (error) {
        console.error('Error fetching websites:', error);
        return NextResponse.json(
            { error: 'Failed to fetch websites' },
            { status: 500 }
        );
    }
}

// POST /api/websites - Create a new website
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, url, description, extractionConfig, crawlSchedule } = body;

        if (!name || !url) {
            return NextResponse.json(
                { error: 'Name and URL are required' },
                { status: 400 }
            );
        }

        // Validate URL format
        try {
            new URL(url);
        } catch {
            return NextResponse.json(
                { error: 'Invalid URL format' },
                { status: 400 }
            );
        }

        const [newWebsite] = await db
            .insert(websites)
            .values({
                userId: session.user.id,
                name,
                url,
                description,
                extractionConfig,
                crawlSchedule,
                status: 'pending',
            })
            .returning();

        return NextResponse.json(newWebsite, { status: 201 });
    } catch (error) {
        console.error('Error creating website:', error);
        return NextResponse.json(
            { error: 'Failed to create website' },
            { status: 500 }
        );
    }
}
