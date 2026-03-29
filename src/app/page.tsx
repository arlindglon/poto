'use client';

import { useState, useCallback } from 'react';
import AdminLogin from '@/components/gallery/admin-login';
import AdminPanel from '@/components/gallery/admin-panel';
import { PublicGallery } from '@/components/gallery/public-gallery';
import { SetupCheck } from '@/components/gallery/setup-check';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Image as ImageIcon, Settings, ShieldCheck } from 'lucide-react';

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSitesChanged = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md">
                <ImageIcon className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">
                  Photo Gallery
                </h1>
                <p className="text-xs text-muted-foreground hidden sm:block">
                  Blogger ইমেজ গ্যালারি
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href="https://www.blogger.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-accent"
              >
                Blogger.com
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        <Tabs defaultValue="gallery" className="space-y-6">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
            <TabsTrigger value="gallery" className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4" />
              <span>গ্যালারি</span>
            </TabsTrigger>
            <TabsTrigger value="admin" className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              <span>অ্যাডমিন</span>
            </TabsTrigger>
          </TabsList>

          {/* Public Gallery Tab */}
          <TabsContent value="gallery" className="mt-6">
            <PublicGallery />
          </TabsContent>

          {/* Admin Tab */}
          <TabsContent value="admin" className="mt-6">
            <div className="max-w-2xl mx-auto space-y-6">
              {/* Database Setup Check */}
              <SetupCheck />

              <div className="text-center mb-2">
                <h2 className="text-lg font-semibold flex items-center justify-center gap-2">
                  <Settings className="h-5 w-5 text-muted-foreground" />
                  অ্যাডমিন প্যানেল
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Blogger সাইট যোগ ও মুছে ফেলুন (শুধুমাত্র Master Admin)
                </p>
              </div>

              <Separator />

              <AdminLogin />

              <Separator />

              <AdminPanel onSitesChanged={handleSitesChanged} />
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <p>Photo Gallery &copy; {new Date().getFullYear()} - Blogger ইমেজ গ্যালারি</p>
            <p>Blogger সাইট থেকে স্বয়ংক্রিয়ভাবে ছবি সংগ্রহ করা হয়</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
