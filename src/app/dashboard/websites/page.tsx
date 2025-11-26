'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { WebsiteCard } from '@/components/website-card';
import { WebsiteForm } from '@/components/website-form';
import { Plus, Loader2, Globe } from 'lucide-react';

export default function WebsitesPage() {
    const [websites, setWebsites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

    useEffect(() => {
        fetchWebsites();
    }, []);

    const fetchWebsites = async () => {
        try {
            const response = await fetch('/api/websites');
            const data = await response.json();
            setWebsites(data);
        } catch (error) {
            console.error('Error fetching websites:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Websites</h1>
                    <p className="text-muted-foreground">
                        Manage and configure websites to crawl
                    </p>
                </div>

                <Button onClick={() => setIsAddDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Website
                </Button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
            ) : websites.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                    <Globe className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No websites yet</h3>
                    <p className="text-muted-foreground mb-4">
                        Add your first website to start crawling
                    </p>
                    <Button onClick={() => setIsAddDialogOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Website
                    </Button>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {websites.map((website: any) => (
                        <WebsiteCard
                            key={website.id}
                            website={website}
                            onRefresh={fetchWebsites}
                            onDelete={fetchWebsites}
                        />
                    ))}
                </div>
            )}

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Add New Website</DialogTitle>
                    </DialogHeader>
                    <WebsiteForm
                        onSuccess={() => {
                            setIsAddDialogOpen(false);
                            fetchWebsites();
                        }}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
}
