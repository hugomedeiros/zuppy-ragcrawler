import { google } from '@ai-sdk/google';
import { generateText, embed, streamText } from 'ai';

if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    throw new Error('GOOGLE_GENERATIVE_AI_API_KEY is not set');
}

// Gemini models
export const geminiFlash = google('gemini-2.0-flash-exp');
export const geminiPro = google('gemini-1.5-pro-latest');
export const embeddingModel = google.textEmbeddingModel('text-embedding-004');

/**
 * Extract and clean main content from scraped page using AI
 */
export async function extractMainContent(
    rawContent: string,
    customPrompt?: string
): Promise<string> {
    const prompt = customPrompt || `
You are a content extraction expert. Your task is to extract the main, valuable content from the following scraped web page.

Instructions:
- Remove navigation menus, headers, footers, advertisements, and other boilerplate
- Keep the core informational content
- Preserve structure (headings, lists, etc.)
- Keep it concise and relevant
- Remove any "cookie notices", "subscribe to newsletter" type content
- If the content contains code examples, preserve them
- Output clean markdown format

Scraped Content:
${rawContent}

Extract the main content:`;

    try {
        const { text } = await generateText({
            model: geminiFlash,
            prompt,
            temperature: 0.3,
            maxTokens: 4000,
        });

        return text.trim();
    } catch (error) {
        console.error('Error extracting content with AI:', error);
        // Fallback: return original content with some basic cleanup
        return rawContent.trim();
    }
}

/**
 * Generate summary of content
 */
export async function generateSummary(content: string): Promise<string> {
    try {
        const { text } = await generateText({
            model: geminiFlash,
            prompt: `Provide a concise 2-3 sentence summary of the following content:\n\n${content.substring(0, 8000)}`,
            temperature: 0.5,
            maxTokens: 200,
        });

        return text.trim();
    } catch (error) {
        console.error('Error generating summary:', error);
        return content.substring(0, 200) + '...';
    }
}

/**
 * Generate embeddings for text chunks
 */
export async function generateEmbedding(text: string): Promise<number[]> {
    try {
        const { embedding } = await embed({
            model: embeddingModel,
            value: text,
        });

        return embedding;
    } catch (error) {
        console.error('Error generating embedding:', error);
        throw error;
    }
}

/**
 * Generate embeddings for multiple text chunks (batched)
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
    try {
        const embeddings = await Promise.all(
            texts.map((text) => generateEmbedding(text))
        );
        return embeddings;
    } catch (error) {
        console.error('Error generating embeddings:', error);
        throw error;
    }
}

/**
 * Stream AI response for RAG queries
 */
export async function streamRAGResponse(
    query: string,
    context: string[]
): Promise<ReturnType<typeof streamText>> {
    const contextText = context.join('\n\n---\n\n');

    const prompt = `You are a helpful AI assistant with access to a knowledge base. Answer the user's question based on the provided context. If the context doesn't contain relevant information, say so.

Context:
${contextText}

User Question: ${query}

Provide a detailed and accurate answer based on the context above:`;

    return streamText({
        model: geminiPro,
        prompt,
        temperature: 0.7,
        maxTokens: 2000,
    });
}
