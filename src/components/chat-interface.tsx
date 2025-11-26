'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Send, Loader2, ExternalLink } from 'lucide-react';

interface Message {
    role: 'user' | 'assistant';
    content: string;
    sources?: Array<{
        url: string;
        title: string | null;
        website: string;
        similarity: number;
    }>;
}

export function ChatInterface({ websiteIds }: { websiteIds?: string[] }) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        setIsLoading(true);

        // Add user message
        setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);

        try {
            const response = await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query: userMessage,
                    websiteIds,
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to get response');
            }

            const reader = response.body?.getReader();
            const decoder = new TextDecoder();

            if (!reader) {
                throw new Error('No reader available');
            }

            let assistantMessage = '';
            let sources: any[] = [];
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    if (!line.trim()) continue;

                    try {
                        const data = JSON.parse(line);

                        if (data.type === 'sources') {
                            sources = data.sources;
                        } else if (data.type === 'text') {
                            assistantMessage += data.content;
                            // Update assistant message in real-time
                            setMessages((prev) => {
                                const lastMessage = prev[prev.length - 1];
                                if (lastMessage?.role === 'assistant') {
                                    return [
                                        ...prev.slice(0, -1),
                                        { ...lastMessage, content: assistantMessage },
                                    ];
                                } else {
                                    return [...prev, { role: 'assistant', content: assistantMessage }];
                                }
                            });
                        } else if (data.type === 'done') {
                            // Add sources to the final message
                            setMessages((prev) => {
                                const lastMessage = prev[prev.length - 1];
                                return [
                                    ...prev.slice(0, -1),
                                    { ...lastMessage, sources },
                                ];
                            });
                        } else if (data.type === 'error') {
                            throw new Error(data.error);
                        }
                    } catch (parseError) {
                        console.error('Error parsing line:', line, parseError);
                    }
                }
            }
        } catch (error) {
            console.error('Error:', error);
            setMessages((prev) => [
                ...prev,
                {
                    role: 'assistant',
                    content: 'Sorry, I encountered an error processing your request.',
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center text-muted-foreground py-12">
                        <h3 className="text-lg font-medium mb-2">Ask anything about your scraped content</h3>
                        <p className="text-sm">Type a question below to search through your knowledge base</p>
                    </div>
                )}

                {messages.map((message, idx) => (
                    <div
                        key={idx}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <Card
                            className={`max-w-[80%] p-4 ${message.role === 'user'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted'
                                }`}
                        >
                            <div className="prose prose-sm dark:prose-invert max-w-none">
                                {message.content}
                            </div>

                            {/* Sources */}
                            {message.sources && message.sources.length > 0 && (
                                <div className="mt-4 pt-4 border-t">
                                    <p className="text-xs font-medium mb-2">Sources:</p>
                                    <div className="space-y-2">
                                        {message.sources.map((source, sourceIdx) => (
                                            <a
                                                key={sourceIdx}
                                                href={source.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-start gap-2 text-xs hover:underline group"
                                            >
                                                <ExternalLink className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                                <div>
                                                    <div className="font-medium">
                                                        {source.title || 'Untitled'}
                                                    </div>
                                                    <div className="text-muted-foreground truncate">
                                                        {source.website} • {(source.similarity * 100).toFixed(0)}% match
                                                    </div>
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </Card>
                    </div>
                ))}

                {isLoading && messages[messages.length - 1]?.role === 'user' && (
                    <div className="flex justify-start">
                        <Card className="max-w-[80%] p-4 bg-muted">
                            <Loader2 className="w-4 h-4 animate-spin" />
                        </Card>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t p-4">
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask a question..."
                        className="resize-none"
                        rows={3}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit(e);
                            }
                        }}
                    />
                    <Button type="submit" disabled={!input.trim() || isLoading} size="icon">
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Send className="w-4 h-4" />
                        )}
                    </Button>
                </form>
                <p className="text-xs text-muted-foreground mt-2">
                    Press Enter to send, Shift+Enter for new line
                </p>
            </div>
        </div>
    );
}
