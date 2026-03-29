'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAdminStore } from '@/store/admin-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Plus,
  Trash2,
  Loader2,
  RefreshCw,
  Globe,
  Image as ImageIcon,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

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

export default function AdminPanel({ onSitesChanged }: { onSitesChanged: () => void }) {
  const { isAuthenticated, isLoading, checkAuth } = useAdminStore();
  const [sites, setSites] = useState<BloggerSite[]>([]);
  const [loadingSites, setLoadingSites] = useState(true);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [blogUrl, setBlogUrl] = useState('');
  const [emailToPost, setEmailToPost] = useState('');
  const { toast } = useToast();

  const fetchSites = useCallback(async () => {
    try {
      setLoadingSites(true);
      const res = await fetch('/api/blogs');
      const data = await res.json();
      if (data.success) {
        setSites(data.sites);
      }
    } catch {
      toast({
        title: 'ত্রুটি',
        description: 'ব্লগ সাইট লোড করতে সমস্যা হয়েছে',
        variant: 'destructive',
      });
    } finally {
      setLoadingSites(false);
    }
  }, [toast]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchSites();
    }
  }, [isAuthenticated, fetchSites]);

  const handleAddSite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !blogUrl.trim()) return;

    setAdding(true);
    try {
      const res = await fetch('/api/blogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          blogUrl: blogUrl.trim(),
          emailToPost: emailToPost.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (data.success) {
        toast({
          title: 'সফল!',
          description: `"${name}" সফলভাবে যোগ হয়েছে`,
        });
        setName('');
        setBlogUrl('');
        setEmailToPost('');
        fetchSites();
        onSitesChanged();
      } else {
        toast({
          title: 'ব্যর্থ',
          description: data.message,
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: 'ত্রুটি',
        description: 'সার্ভার ত্রুটি ঘটেছে',
        variant: 'destructive',
      });
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteSite = async (id: string, siteName: string) => {
    setDeleting(id);
    try {
      const res = await fetch(`/api/blogs/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (data.success) {
        toast({
          title: 'সফল!',
          description: `"${siteName}" সফলভাবে মুছে ফেলা হয়েছে`,
        });
        fetchSites();
        onSitesChanged();
      } else {
        toast({
          title: 'ব্যর্থ',
          description: data.message,
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: 'ত্রুটি',
        description: 'সার্ভার ত্রুটি',
        variant: 'destructive',
      });
    } finally {
      setDeleting(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>ব্লগ সাইট পরিচালনা করতে অ্যাডমিন লগইন করুন</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Add New Blog Site Form */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Plus className="h-5 w-5 text-emerald-600" />
            নতুন Blogger সাইট যোগ করুন
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddSite} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="site-name">সাইটের নাম (যেমন: আমার ব্লগ)</Label>
              <Input
                id="site-name"
                placeholder="আপনার ব্লগের নাম লিখুন"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="blog-url">Blogger URL (যেমন: myblog.blogspot.com)</Label>
              <Input
                id="blog-url"
                placeholder="myblog.blogspot.com"
                value={blogUrl}
                onChange={(e) => setBlogUrl(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email-post">Email-to-Post ঠিকানা (ঐচ্ছিক)</Label>
              <Input
                id="email-post"
                type="email"
                placeholder="email@blogger.com"
                value={emailToPost}
                onChange={(e) => setEmailToPost(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700"
              disabled={adding}
            >
              {adding ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  যোগ করা হচ্ছে...
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  যোগ করুন
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* List of Blog Sites */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Globe className="h-5 w-5 text-emerald-600" />
              ব্লগ সাইট তালিকা
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchSites}
              disabled={loadingSites}
            >
              <RefreshCw className={`h-4 w-4 mr-1 ${loadingSites ? 'animate-spin' : ''}`} />
              রিফ্রেশ
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loadingSites && sites.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : sites.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <ImageIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>কোনো ব্লগ সাইট যোগ করা হয়নি</p>
              <p className="text-sm mt-1">উপরে ফর্ম থেকে নতুন সাইট যোগ করুন</p>
            </div>
          ) : (
            <div className="space-y-3">
              {sites.map((site) => (
                <div
                  key={site.id}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card hover:shadow-sm transition-shadow"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-sm truncate">{site.name}</h4>
                      <a
                        href={site.blogUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-emerald-600 transition-colors shrink-0"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{site.blogUrl}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      <ImageIcon className="h-3 w-3 inline mr-1" />
                      {site.imageCount} ছবি
                    </p>
                  </div>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 shrink-0 ml-2"
                        disabled={deleting === site.id}
                      >
                        {deleting === site.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>আপনি কি নিশ্চিত?</AlertDialogTitle>
                        <AlertDialogDescription>
                          &quot;{site.name}&quot; সাইটটি মুছে ফেলা হবে। এই কাজ পূর্বাবস্থায় ফেরানো যাবে না।
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>বাতিল</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteSite(site.id, site.name)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          মুছে ফেলুন
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
