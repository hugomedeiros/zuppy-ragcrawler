'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Globe, FileText, Clock, AlertCircle } from 'lucide-react';

export default function DashboardPage() {
    const [stats, setStats] = useState({
        totalWebsites: 0,
        activeWebsites: 0,
        totalPages: 0,
        recentErrors: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [websitesRes, contentRes] = await Promise.all([
                fetch('/api/websites'),
                fetch('/api/content?limit=1000'),
            ]);

            const websites = await websitesRes.json();
            const content = await contentRes.json();

            setStats({
                totalWebsites: websites.length || 0,
                activeWebsites:
                    websites.filter((w: any) => w.status === 'active').length || 0,
                totalPages: content.pages?.length || 0,
                recentErrors:
                    websites.filter((w: any) => w.status === 'error').length || 0,
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        {
            title: 'Total Websites',
            value: stats.totalWebsites,
            icon: Globe,
            color: 'text-blue-600',
        },
        {
            title: 'Active Websites',
            value: stats.activeWebsites,
            icon: Clock,
            color: 'text-green-600',
        },
        {
            title: 'Total Pages',
            value: stats.totalPages,
            icon: FileText,
            color: 'text-purple-600',
        },
        {
            title: 'Errors',
            value: stats.recentErrors,
            icon: AlertCircle,
            color: 'text-red-600',
        },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
                <p className="text-muted-foreground">
                    Overview of your RAG crawler system
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {statCards.map((stat) => (
                    <Card key={stat.title} className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                                <p className="text-3xl font-bold">
                                    {loading ? '-' : stat.value}
                                </p>
                            </div>
                            <stat.icon className={`w-8 h-8 ${stat.color}`} />
                        </div>
                    </Card>
                ))}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card className="p-6">
                    <h3 className="font-semibold mb-4">Quick Actions</h3>
                    <div className="space-y-2">
                        <a
                            href="/dashboard/websites"
                            className="block p-4 rounded-lg hover:bg-muted transition-colors"
                        >
                            <div className="font-medium">Add New Website</div>
                            <div className="text-sm text-muted-foreground">
                                Start crawling a new website
                            </div>
                        </a>
                        <a
                            href="/dashboard/query"
                            className="block p-4 rounded-lg hover:bg-muted transition-colors"
                        >
                            <div className="font-medium">Query Knowledge Base</div>
                            <div className="text-sm text-muted-foreground">
                                Ask questions about your scraped content
                            </div>
                        </a>
                    </div>
                </Card>

                <Card className="p-6">
                    <h3 className="font-semibold mb-4">Getting Started</h3>
                    <ol className="space-y-3 text-sm">
                        <li className="flex gap-3">
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">
                                1
                            </span>
                            <div>
                                <div className="font-medium">Add a website</div>
                                <div className="text-muted-foreground">
                                    Configure which sites to crawl
                                </div>
                            </div>
                        </li>
                        <li className="flex gap-3">
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">
                                2
                            </span>
                            <div>
                                <div className="font-medium">Scrape content</div>
                                <div className="text-muted-foreground">
                                    AI will extract and index the content
                                </div>
                            </div>
                        </li>
                        <li className="flex gap-3">
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">
                                3
                            </span>
                            <div>
                                <div className="font-medium">Query your data</div>
                                <div className="text-muted-foreground">
                                    Use natural language to search
                                </div>
                            </div>
                        </li>
                    </ol>
                </Card>
            </div>
        </div>
    );
}
