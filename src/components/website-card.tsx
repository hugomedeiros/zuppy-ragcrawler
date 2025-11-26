'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical, Play, Edit, Trash2, ExternalLink } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';
import { toast } from 'sonner';

interface Website {
    id: string;
    name: string;
    url: string;
    description?: string | null;
    status: 'pending' | 'active' | 'crawling' | 'paused' | 'error';
    lastCrawled?: Date | string | null;
    errorMessage?: string | null;
    createdAt: Date | string;
}

interface WebsiteCardProps {
    website: Website;
    onRefresh?: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
}

const statusColor = {
    pending: 'bg-gray-500',
    active: 'bg-green-500',
    crawling: 'bg-blue-500 animate-pulse',
    paused: 'bg-yellow-500',
    error: 'bg-red-500',
};

const statusLabel = {
    pending: 'Pending',
    active: 'Active',
    crawling: 'Crawling...',
    paused: 'Paused',
    error: 'Error',
};

export function WebsiteCard({
    website,
    onRefresh,
    onEdit,
    onDelete,
}: WebsiteCardProps) {
    const handleScrape = async () => {
        try {
            toast.info('Starting scrape...');
            const response = await fetch(`/api/websites/${website.id}/scrape`, {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error('Failed to start scraping');
            }

            toast.success('Scraping started successfully');

            if (onRefresh) {
                setTimeout(onRefresh, 1000);
            }
        } catch (error) {
            console.error('Error starting scrape:', error);
            toast.error('Failed to start scraping');
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this website? This cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch(`/api/websites/${website.id}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to delete website');
            }

            toast.success('Website deleted successfully');

            if (onDelete) {
                onDelete();
            }
        } catch (error) {
            console.error('Error deleting website:', error);
            toast.error('Failed to delete website');
        }
    };

    return (
        <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg">{website.name}</h3>
                        <Badge
                            variant="secondary"
                            className={`${statusColor[website.status]} text-white`}
                        >
                            {statusLabel[website.status]}
                        </Badge>
                    </div>

                    <a
                        href={website.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-muted-foreground hover:underline flex items-center gap-1 mb-2"
                    >
                        {website.url}
                        <ExternalLink className="w-3 h-3" />
                    </a>

                    {website.description && (
                        <p className="text-sm text-muted-foreground mt-2">
                            {website.description}
                        </p>
                    )}

                    {website.errorMessage && (
                        <div className="mt-2 text-sm text-destructive">
                            Error: {website.errorMessage}
                        </div>
                    )}

                    <div className="mt-4 text-xs text-muted-foreground">
                        {website.lastCrawled ? (
                            <span>Last crawled {formatRelativeTime(website.lastCrawled)}</span>
                        ) : (
                            <span>Never crawled</span>
                        )}
                    </div>
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem
                            onClick={handleScrape}
                            disabled={website.status === 'crawling'}
                        >
                            <Play className="w-4 h-4 mr-2" />
                            Scrape Now
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={onEdit}>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </Card>
    );
}
