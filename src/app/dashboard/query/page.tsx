'use client';

import { Card } from '@/components/ui/card';
import { ChatInterface } from '@/components/chat-interface';

export default function QueryPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold mb-2">Query Knowledge Base</h1>
                <p className="text-muted-foreground">
                    Ask questions about your scraped content using natural language
                </p>
            </div>

            <Card className="h-[calc(100vh-16rem)]">
                <ChatInterface />
            </Card>
        </div>
    );
}
