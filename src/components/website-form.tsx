'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface WebsiteFormProps {
    onSuccess?: () => void;
    initialData?: {
        id?: string;
        name: string;
        url: string;
        description?: string;
        extractionConfig?: {
            maxPages?: number;
            excludePatterns?: string[];
            customPrompt?: string;
        };
        crawlSchedule?: string;
    };
}

export function WebsiteForm({ onSuccess, initialData }: WebsiteFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        url: initialData?.url || '',
        description: initialData?.description || '',
        maxPages: initialData?.extractionConfig?.maxPages || 100,
        excludePatterns: initialData?.extractionConfig?.excludePatterns?.join(', ') || '',
        customPrompt: initialData?.extractionConfig?.customPrompt || '',
        crawlSchedule: initialData?.crawlSchedule || '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const endpoint = initialData?.id
                ? `/api/websites/${initialData.id}`
                : '/api/websites';

            const method = initialData?.id ? 'PUT' : 'POST';

            const excludePatterns = formData.excludePatterns
                .split(',')
                .map((p) => p.trim())
                .filter(Boolean);

            const response = await fetch(endpoint, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    url: formData.url,
                    description: formData.description,
                    extractionConfig: {
                        maxPages: formData.maxPages,
                        excludePatterns,
                        customPrompt: formData.customPrompt || undefined,
                    },
                    crawlSchedule: formData.crawlSchedule || undefined,
                }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to save website');
            }

            toast.success(
                initialData?.id
                    ? 'Website updated successfully'
                    : 'Website created successfully'
            );

            if (onSuccess) {
                onSuccess();
            }
        } catch (error) {
            console.error('Error saving website:', error);
            toast.error(error instanceof Error ? error.message : 'Failed to save website');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Website Name *</Label>
                    <Input
                        id="name"
                        placeholder="My Documentation Site"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="url">Website URL *</Label>
                    <Input
                        id="url"
                        type="url"
                        placeholder="https://example.com"
                        value={formData.url}
                        onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                        required
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                        id="description"
                        placeholder="A brief description of this website..."
                        value={formData.description}
                        onChange={(e) =>
                            setFormData({ ...formData, description: e.target.value })
                        }
                        rows={3}
                    />
                </div>
            </div>

            <Card className="p-4 space-y-4">
                <h3 className="font-medium">Scraping Configuration</h3>

                <div className="space-y-2">
                    <Label htmlFor="maxPages">Max Pages to Scrape</Label>
                    <Input
                        id="maxPages"
                        type="number"
                        min="1"
                        max="1000"
                        value={formData.maxPages}
                        onChange={(e) =>
                            setFormData({ ...formData, maxPages: parseInt(e.target.value) })
                        }
                    />
                    <p className="text-xs text-muted-foreground">
                        Maximum number of pages to crawl (1-1000)
                    </p>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="excludePatterns">Exclude Patterns</Label>
                    <Input
                        id="excludePatterns"
                        placeholder="/blog/*, /archive/*, /tag/*"
                        value={formData.excludePatterns}
                        onChange={(e) =>
                            setFormData({ ...formData, excludePatterns: e.target.value })
                        }
                    />
                    <p className="text-xs text-muted-foreground">
                        Comma-separated URL patterns to exclude
                    </p>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="customPrompt">Custom AI Extraction Prompt (Optional)</Label>
                    <Textarea
                        id="customPrompt"
                        placeholder="Extract only the main article content, ignore sidebars and ads..."
                        value={formData.customPrompt}
                        onChange={(e) =>
                            setFormData({ ...formData, customPrompt: e.target.value })
                        }
                        rows={4}
                    />
                    <p className="text-xs text-muted-foreground">
                        Custom instructions for AI content extraction. Leave empty for default behavior.
                    </p>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="crawlSchedule">Crawl Schedule (Cron Expression)</Label>
                    <Input
                        id="crawlSchedule"
                        placeholder="0 0 * * * (daily at midnight)"
                        value={formData.crawlSchedule}
                        onChange={(e) =>
                            setFormData({ ...formData, crawlSchedule: e.target.value })
                        }
                    />
                    <p className="text-xs text-muted-foreground">
                        Schedule automatic re-crawls (e.g., "0 0 * * *" for daily)
                    </p>
                </div>
            </Card>

            <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {initialData?.id ? 'Updating...' : 'Creating...'}
                    </>
                ) : (
                    <>{initialData?.id ? 'Update Website' : 'Create Website'}</>
                )}
            </Button>
        </form>
    );
}
