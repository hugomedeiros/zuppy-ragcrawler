'use client';

import { ProtectedRoute } from '@/components/protected-route';
import { Button } from '@/components/ui/button';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Globe, MessageSquare, LogOut, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { data: session } = useSession();
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const navigation = [
        { name: 'Dashboard', href: '/dashboard', icon: Home },
        { name: 'Websites', href: '/dashboard/websites', icon: Globe },
        { name: 'Query', href: '/dashboard/query', icon: MessageSquare },
    ];

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                {/* Sidebar */}
                <aside
                    className={cn(
                        'fixed left-0 top-0 h-full bg-white dark:bg-gray-800 border-r transition-all duration-300 z-20',
                        sidebarOpen ? 'w-64' : 'w-0 -translate-x-full'
                    )}
                >
                    <div className="p-6">
                        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                            Zuppy
                        </h1>
                    </div>

                    <nav className="px-4 space-y-2">
                        {navigation.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link key={item.href} href={item.href}>
                                    <Button
                                        variant={isActive ? 'secondary' : 'ghost'}
                                        className="w-full justify-start"
                                    >
                                        <item.icon className="w-4 h-4 mr-2" />
                                        {item.name}
                                    </Button>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
                        <div className="text-sm text-muted-foreground mb-2">
                            {session?.user?.email}
                        </div>
                        <Button
                            variant="ghost"
                            className="w-full justify-start"
                            onClick={() => signOut()}
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Sign Out
                        </Button>
                    </div>
                </aside>

                {/* Main Content */}
                <div
                    className={cn(
                        'transition-all duration-300',
                        sidebarOpen ? 'ml-64' : 'ml-0'
                    )}
                >
                    <header className="bg-white dark:bg-gray-800 border-b px-6 py-4 flex items-center justify-between">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                        >
                            <Menu className="w-5 h-5" />
                        </Button>

                        <div className="flex items-center gap-4">
                            <span className="text-sm text-muted-foreground">
                                Welcome back, {session?.user?.name || session?.user?.email}
                            </span>
                        </div>
                    </header>

                    <main className="p-6">{children}</main>
                </div>
            </div>
        </ProtectedRoute>
    );
}
