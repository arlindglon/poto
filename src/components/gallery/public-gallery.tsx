'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAdminStore } from '@/store/admin-store';
import { GalleryImageGrid } from './image-grid';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Image as ImageIcon,
  Globe,
  Loader2,
  ChevronRight,
  ImageOff,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

interface BloggerSite {
  id: string;
  name: string;
  blogUrl: string;
  emailToPost: string | null;
  imageCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export function PublicGallery() {
  const [sites, setSites] = useState<BloggerSite[]>([]);
  const [selectedSite, setSelectedSite] = useState<BloggerSite | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSidebar, setShowSidebar] = useState(true);

  const fetchSites = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/blogs');
      const data = await res.json();
      if (data.success) {
        setSites(data.sites);
        // Auto-select first site if none selected
        if (data.sites.length > 0 && !selectedSite) {
          setSelectedSite(data.sites[0]);
        }
        // If selected site was deleted, reset
        if (selectedSite && !data.sites.find(s => s.id === selectedSite.id)) {
          setSelectedSite(data.sites.length > 0 ? data.sites[0] : null);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [selectedSite]);

  useEffect(() => {
    fetchSites();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-3 text-muted-foreground">গ্যালারি লোড হচ্ছে...</span>
      </div>
    );
  }

  if (sites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-4">
          <ImageOff className="h-10 w-10 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium mb-2">কোনো গ্যালারি পাওয়া যায়নি</h3>
        <p className="text-muted-foreground max-w-sm">
          এখনো কোনো Blogger সাইট যোগ করা হয়নি। অ্যাডমিন নতুন সাইট যোগ করলে এখানে ছবি দেখা যাবে।
        </p>
      </div>
    );
  }

  return (
    <div className="flex gap-6 min-h-[500px]">
      {/* Sidebar - Blog Sites List */}
      {showSidebar && (
        <div className="w-72 shrink-0 space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
              গ্যালারি সাইট
            </h3>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 md:hidden"
              onClick={() => setShowSidebar(false)}
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          </div>

          {sites.map((site) => (
            <Card
              key={site.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedSite?.id === site.id
                  ? 'border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500/20'
                  : 'hover:border-emerald-200'
              }`}
              onClick={() => setSelectedSite(site)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                    <Globe className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate">{site.name}</h4>
                    <div className="flex items-center gap-1 mt-0.5">
                      <ImageIcon className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{site.imageCount} ছবি</span>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Main Gallery Area */}
      <div className="flex-1 min-w-0">
        {!showSidebar && (
          <Button
            variant="outline"
            size="sm"
            className="mb-4"
            onClick={() => setShowSidebar(true)}
          >
            <PanelLeftOpen className="h-4 w-4 mr-2" />
            সাইট তালিকা
          </Button>
        )}

        {selectedSite ? (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div>
                <h2 className="text-xl font-bold">{selectedSite.name}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <a
                    href={selectedSite.blogUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-emerald-600 transition-colors"
                  >
                    {selectedSite.blogUrl}
                  </a>
                  <Badge variant="secondary" className="text-xs">
                    <ImageIcon className="h-3 w-3 mr-1" />
                    {selectedSite.imageCount} ছবি
                  </Badge>
                </div>
              </div>
            </div>
            <GalleryImageGrid
              siteId={selectedSite.id}
              siteName={selectedSite.name}
              blogUrl={selectedSite.blogUrl}
              onRefresh={fetchSites}
            />
          </div>
        ) : (
          <div className="flex items-center justify-center py-20 text-center">
            <p className="text-muted-foreground">বাম দিক থেকে একটি সাইট নির্বাচন করুন</p>
          </div>
        )}
      </div>
    </div>
  );
}
