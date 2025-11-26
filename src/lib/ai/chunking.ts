/**
 * Chunk text into smaller pieces for embedding
 * Uses simple sliding window approach with overlap
 */
export interface TextChunk {
    content: string;
    index: number;
    metadata: {
        startChar: number;
        endChar: number;
        tokens: number;
    };
}

const CHUNK_SIZE = 512; // tokens (approximate)
const CHUNK_OVERLAP = 50; // tokens overlap
const CHARS_PER_TOKEN = 4; // rough estimate

export function chunkText(text: string, heading?: string): TextChunk[] {
    if (!text || text.trim().length === 0) {
        return [];
    }

    const chunks: TextChunk[] = [];
    const chunkSizeInChars = CHUNK_SIZE * CHARS_PER_TOKEN;
    const overlapInChars = CHUNK_OVERLAP * CHARS_PER_TOKEN;

    let startChar = 0;
    let chunkIndex = 0;

    while (startChar < text.length) {
        let endChar = Math.min(startChar + chunkSizeInChars, text.length);

        // Try to break at sentence boundary if not at end
        if (endChar < text.length) {
            const lastPeriod = text.lastIndexOf('.', endChar);
            const lastNewline = text.lastIndexOf('\n', endChar);
            const breakPoint = Math.max(lastPeriod, lastNewline);

            if (breakPoint > startChar + chunkSizeInChars / 2) {
                endChar = breakPoint + 1;
            }
        }

        const chunkContent = text.substring(startChar, endChar).trim();

        if (chunkContent.length > 0) {
            chunks.push({
                content: chunkContent,
                index: chunkIndex,
                metadata: {
                    startChar,
                    endChar,
                    tokens: Math.ceil(chunkContent.length / CHARS_PER_TOKEN),
                },
            });
            chunkIndex++;
        }

        // Move start position with overlap
        startChar = endChar - overlapInChars;

        // Prevent infinite loop
        if (startChar >= text.length - overlapInChars) {
            break;
        }
    }

    return chunks;
}

/**
 * Chunk by markdown headings for better semantic chunking
 */
export function chunkByHeadings(markdown: string): TextChunk[] {
    const lines = markdown.split('\n');
    const sections: { heading?: string; content: string }[] = [];
    let currentSection: { heading?: string; content: string } = { content: '' };

    for (const line of lines) {
        if (line.match(/^#{1,6}\s/)) {
            // New section
            if (currentSection.content.trim()) {
                sections.push(currentSection);
            }
            currentSection = {
                heading: line.replace(/^#{1,6}\s/, '').trim(),
                content: line + '\n',
            };
        } else {
            currentSection.content += line + '\n';
        }
    }

    if (currentSection.content.trim()) {
        sections.push(currentSection);
    }

    // Now chunk each section
    const allChunks: TextChunk[] = [];
    let globalIndex = 0;

    for (const section of sections) {
        const sectionChunks = chunkText(section.content, section.heading);
        sectionChunks.forEach((chunk) => {
            allChunks.push({
                ...chunk,
                index: globalIndex++,
            });
        });
    }

    return allChunks;
}
