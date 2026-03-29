'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Loader2,
  Copy,
  Check,
  ExternalLink,
  ImageOff,
  RefreshCw,
  Download,
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

interface GalleryImage {
  url: string;
  title: string;
  thumbnail: string;
  postUrl: string;
  postTitle: string;
  published: string;
}

interface ImageGridProps {
  siteId: string;
  siteName: string;
  blogUrl: string;
  onRefresh: () => void;
}

export function GalleryImageGrid({ siteId, siteName, blogUrl }: ImageGridProps) {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchImages = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetch(`/api/blogs/${siteId}/images`);
      const data = await res.json();

      if (data.success) {
        setImages(data.images);
        if (data.images.length === 0) {
          setError('এই ব্লগে কোনো ছবি পাওয়া যায়নি');
        }
      } else {
        setError(data.message || 'ছবি লোড করতে সমস্যা হয়েছে');
      }
    } catch {
      setError('নেটওয়ার্ক ত্রুটি ঘটেছে');
    } finally {
      setLoading(false);
    }
  }, [siteId]);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const copyToClipboard = async (text: string, id?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (id) setCopiedId(id);
      toast({
        title: 'কপি হয়েছে!',
        description: 'লিংক ক্লিপবোর্ডে কপি করা হয়েছে',
      });
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      if (id) setCopiedId(id);
      toast({
        title: 'কপি হয়েছে!',
        description: 'লিংক ক্লিপবোর্ডে কপি করা হয়েছে',
      });
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const navigateLightbox = (direction: 'prev' | 'next') => {
    if (lightboxIndex === null) return;
    if (direction === 'prev') {
      setLightboxIndex(lightboxIndex > 0 ? lightboxIndex - 1 : images.length - 1);
    } else {
      setLightboxIndex(lightboxIndex < images.length - 1 ? lightboxIndex + 1 : 0);
    }
  };

  // Loading skeleton grid
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <ImageOff className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-muted-foreground mb-4">{error}</p>
        <Button variant="outline" onClick={fetchImages}>
          <RefreshCw className="h-4 w-4 mr-2" />
          আবার চেষ্টা করুন
        </Button>
      </div>
    );
  }

  return (
    <>
      {/* Header with total count and refresh */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">
          মোট <span className="font-semibold text-foreground">{images.length}</span>টি ছবি
        </p>
        <Button variant="outline" size="sm" onClick={fetchImages}>
          <RefreshCw className="h-4 w-4 mr-1" />
          রিফ্রেশ
        </Button>
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((image, index) => (
          <div
            key={`${image.url}-${index}`}
            className="group relative overflow-hidden rounded-lg border bg-card hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
          >
            {/* Image */}
            <div
              className="aspect-square overflow-hidden cursor-pointer relative"
              onClick={() => openLightbox(index)}
            >
              <img
                src={image.thumbnail || image.url}
                alt={image.postTitle}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                loading="lazy"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = image.url;
                  target.onerror = () => {
                    target.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiB2aWV3Qm94PSIwIDAgMTAwIDEwMCI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiNlNWU3ZWIiLz48dGV4dCB4PSI1MCIgeT0iNTUiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM5Y2EzYWYiPuKciMimjCDmiqDigI4g4Kaj4Ka24KaVPC90ZXh0Pjwvc3ZnPg==';
                  };
                }}
              />

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 w-8 p-0 rounded-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      openLightbox(index);
                    }}
                  >
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 w-8 p-0 rounded-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      copyToClipboard(image.url, `img-${index}`);
                    }}
                  >
                    {copiedId === `img-${index}` ? (
                      <Check className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 w-8 p-0 rounded-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(image.postUrl, '_blank');
                    }}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 w-8 p-0 rounded-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      const a = document.createElement('a');
                      a.href = image.url;
                      a.download = `photo-${index}.jpg`;
                      a.target = '_blank';
                      a.rel = 'noopener noreferrer';
                      a.click();
                    }}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="p-3">
              <p className="text-xs font-medium truncate mb-1">{image.postTitle}</p>
              <div className="flex items-center justify-between">
                <button
                  onClick={() => copyToClipboard(image.url, `link-${index}`)}
                  className="text-xs text-muted-foreground hover:text-emerald-600 transition-colors truncate flex items-center gap-1 max-w-[80%]"
                  title="লিংক কপি করুন"
                >
                  {copiedId === `link-${index}` ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-500 shrink-0" />
                      <span className="text-emerald-600">কপি হয়েছে!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 shrink-0" />
                      <span className="truncate">{image.url.split('/').pop()?.substring(0, 20)}...</span>
                    </>
                  )}
                </button>
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">
                  {image.published ? new Date(image.published).toLocaleDateString('bn-BD') : ''}
                </Badge>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      <Dialog open={lightboxIndex !== null} onOpenChange={(open) => !open && closeLightbox()}>
        <DialogContent className="max-w-5xl w-full p-0 bg-black/95 border-none gap-0 overflow-hidden">
          <DialogTitle className="sr-only">
            {lightboxIndex !== null ? images[lightboxIndex]?.postTitle : 'ছবি'}
          </DialogTitle>

          {lightboxIndex !== null && images[lightboxIndex] && (
            <>
              {/* Close Button */}
              <Button
                variant="ghost"
                className="absolute top-3 right-3 z-50 h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-white"
                onClick={closeLightbox}
              >
                <X className="h-5 w-5" />
              </Button>

              {/* Navigation - Previous */}
              <Button
                variant="ghost"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-50 h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 text-white"
                onClick={() => navigateLightbox('prev')}
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>

              {/* Navigation - Next */}
              <Button
                variant="ghost"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-50 h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 text-white"
                onClick={() => navigateLightbox('next')}
              >
                <ChevronRight className="h-6 w-6" />
              </Button>

              {/* Image */}
              <div className="flex items-center justify-center min-h-[300px] max-h-[80vh] p-4">
                <img
                  src={images[lightboxIndex].url}
                  alt={images[lightboxIndex].postTitle}
                  className="max-w-full max-h-[80vh] object-contain rounded-md"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = images[lightboxIndex].thumbnail;
                  }}
                />
              </div>

              {/* Info Bar */}
              <div className="p-4 bg-black/80 text-white flex items-center justify-between flex-wrap gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{images[lightboxIndex].postTitle}</p>
                  <p className="text-xs text-white/60">
                    {lightboxIndex + 1} / {images.length}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="text-xs h-8"
                    onClick={() => copyToClipboard(images[lightboxIndex].url)}
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    লিংক কপি
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="text-xs h-8"
                    onClick={() => window.open(images[lightboxIndex].postUrl, '_blank')}
                  >
                    <ExternalLink className="h-3 w-3 mr-1" />
                    পোস্ট দেখুন
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="text-xs h-8"
                    onClick={() => {
                      const a = document.createElement('a');
                      a.href = images[lightboxIndex].url;
                      a.download = `photo-${lightboxIndex}.jpg`;
                      a.target = '_blank';
                      a.rel = 'noopener noreferrer';
                      a.click();
                    }}
                  >
                    <Download className="h-3 w-3 mr-1" />
                    ডাউনলোড
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
