import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowRight, Zap, Database, Brain } from 'lucide-react';

export default function HomePage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            <div className="container mx-auto px-4 py-16">
                {/* Hero Section */}
                <div className="text-center max-w-4xl mx-auto mb-16">
                    <h1 className="text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                        Zuppy
                    </h1>
                    <p className="text-2xl text-muted-foreground mb-8">
                        AI-Powered RAG Crawler & Scrape System
                    </p>
                    <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                        Automatically crawl websites, extract content with AI, and build a powerful
                        knowledge base you can query with natural language.
                    </p>

                    <div className="flex gap-4 justify-center">
                        <Link href="/auth/signin">
                            <Button size="lg">
                                Get Started
                                <ArrowRight className="ml-2 w-4 h-4" />
                            </Button>
                        </Link>
                        <Link href="/auth/register">
                            <Button size="lg" variant="outline">
                                Create Account
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Features */}
                <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    <Card className="p-6">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-4">
                            <Zap className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">Smart Scraping</h3>
                        <p className="text-muted-foreground">
                            Powered by Firecrawl, automatically crawl and extract content from any
                            website with AI-based filtering.
                        </p>
                    </Card>

                    <Card className="p-6">
                        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-4">
                            <Brain className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">AI Processing</h3>
                        <p className="text-muted-foreground">
                            Gemini AI extracts and structures content, generates embeddings for
                            semantic search and RAG queries.
                        </p>
                    </Card>

                    <Card className="p-6">
                        <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mb-4">
                            <Database className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">Vector Database</h3>
                        <p className="text-muted-foreground">
                            Store and search content using Neon's pgvector for lightning-fast semantic
                            similarity search.
                        </p>
                    </Card>
                </div>

                {/* Tech Stack */}
                <div className="mt-16 text-center">
                    <p className="text-sm text-muted-foreground mb-4">Powered by</p>
                    <div className="flex flex-wrap justify-center gap-6 text-sm font-medium text-muted-foreground">
                        <span>Next.js</span>
                        <span>•</span>
                        <span>Firecrawl</span>
                        <span>•</span>
                        <span>Gemini AI</span>
                        <span>•</span>
                        <span>Neon</span>
                        <span>•</span>
                        <span>pgvector</span>
                        <span>•</span>
                        <span>Tailwind CSS</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
