import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';
import { queryRAG } from '@/lib/ai/rag';

// POST /api/query - Query the RAG system with streaming response
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' },
            });
        }

        const body = await request.json();
        const { query, websiteIds, limit, threshold } = body;

        if (!query || typeof query !== 'string') {
            return new Response(
                JSON.stringify({ error: 'Query is required and must be a string' }),
                {
                    status: 400,
                    headers: { 'Content-Type': 'application/json' },
                }
            );
        }

        // Query the RAG system
        const { response, sources } = await queryRAG(query, {
            websiteIds,
            limit: limit || 10,
            threshold: threshold || 0.5,
        });

        // Create a readable stream for the AI response
        const stream = new ReadableStream({
            async start(controller) {
                // Send sources first  
                const sourcesMessage = JSON.stringify({ type: 'sources', sources }) + '\n';
                controller.enqueue(new TextEncoder().encode(sourcesMessage));

                // Stream the AI response
                try {
                    for await (const chunk of response.textStream) {
                        const message = JSON.stringify({ type: 'text', content: chunk }) + '\n';
                        controller.enqueue(new TextEncoder().encode(message));
                    }

                    // Send completion message
                    const completeMessage = JSON.stringify({ type: 'done' }) + '\n';
                    controller.enqueue(new TextEncoder().encode(completeMessage));
                } catch (error) {
                    console.error('Streaming error:', error);
                    const errorMessage =
                        JSON.stringify({
                            type: 'error',
                            error: error instanceof Error ? error.message : 'Unknown error',
                        }) + '\n';
                    controller.enqueue(new TextEncoder().encode(errorMessage));
                } finally {
                    controller.close();
                }
            },
        });

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                Connection: 'keep-alive',
            },
        });
    } catch (error) {
        console.error('Error in query API:', error);
        return new Response(
            JSON.stringify({
                error: error instanceof Error ? error.message : 'Failed to process query',
            }),
            {
                status: 500,
                headers: { 'Content-Type': 'application/json' },
            }
        );
    }
}
