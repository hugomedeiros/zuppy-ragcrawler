import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { websites } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';

// GET /api/websites/[id] - Get a specific website
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const [website] = await db
            .select()
            .from(websites)
            .where(eq(websites.id, params.id))
            .limit(1);

        if (!website) {
            return NextResponse.json({ error: 'Website not found' }, { status: 404 });
        }

        return NextResponse.json(website);
    } catch (error) {
        console.error('Error fetching website:', error);
        return NextResponse.json(
            { error: 'Failed to fetch website' },
            { status: 500 }
        );
    }
}

// PUT /api/websites/[id] - Update a website
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, url, description, extractionConfig, crawlSchedule, status } =
            body;

        const [updatedWebsite] = await db
            .update(websites)
            .set({
                name,
                url,
                description,
                extractionConfig,
                crawlSchedule,
                status,
                updatedAt: new Date(),
            })
            .where(eq(websites.id, params.id))
            .returning();

        if (!updatedWebsite) {
            return NextResponse.json({ error: 'Website not found' }, { status: 404 });
        }

        return NextResponse.json(updatedWebsite);
    } catch (error) {
        console.error('Error updating website:', error);
        return NextResponse.json(
            { error: 'Failed to update website' },
            { status: 500 }
        );
    }
}

// DELETE /api/websites/[id] - Delete a website
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await db.delete(websites).where(eq(websites.id, params.id));

        return NextResponse.json({ message: 'Website deleted successfully' });
    } catch (error) {
        console.error('Error deleting website:', error);
        return NextResponse.json(
            { error: 'Failed to delete website' },
            { status: 500 }
        );
    }
}
