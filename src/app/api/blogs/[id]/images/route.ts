import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/blogs/[id]/images - Fetch images from a Blogger site
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Get blog site from Supabase
    const { data: site, error: siteError } = await supabase
      .from('BloggerSite')
      .select('*')
      .eq('id', id)
      .single();

    if (siteError || !site) {
      return NextResponse.json(
        { success: false, message: 'ব্লগ সাইট পাওয়া যায়নি' },
        { status: 404 }
      );
    }

    // Extract blog name from URL
    let blogName = '';
    try {
      const urlObj = new URL(site.blogUrl);
      blogName = urlObj.hostname.replace('.blogspot.com', '').replace('.blogspot.', '');
    } catch {
      blogName = site.blogUrl.replace(/https?:\/\//, '').split('/')[0];
    }

    // Use Blogger feed API to fetch posts
    const feedUrl = `https://${blogName}.blogspot.com/feeds/posts/default?alt=json&max-results=500`;

    let data: any;
    try {
      const response = await fetch(feedUrl, {
        next: { revalidate: 3600 },
      });

      if (!response.ok) {
        // Try alternative URL
        const altFeedUrl = `https://www.blogger.com/feeds/${blogName}/posts/default?alt=json&max-results=500`;
        const altResponse = await fetch(altFeedUrl, {
          next: { revalidate: 3600 },
        });

        if (!altResponse.ok) {
          return NextResponse.json(
            { success: false, message: 'ব্লগ থেকে ডেটা আনতে সমস্যা হয়েছে' },
            { status: 500 }
          );
        }

        data = await altResponse.json();
      } else {
        data = await response.json();
      }
    } catch (fetchError) {
      console.error('Fetch error:', fetchError);
      return NextResponse.json(
        { success: false, message: 'ব্লগ সার্ভারে সংযোগ করতে সমস্যা হয়েছে' },
        { status: 500 }
      );
    }

    // Process the feed
    const images: Array<{
      url: string;
      title: string;
      thumbnail: string;
      postUrl: string;
      postTitle: string;
      published: string;
    }> = [];

    const entries = data.feed?.entry || [];

    for (const entry of entries) {
      const postTitle = entry.title?.$t || 'শিরোনামহীন';
      const postUrl = entry.link?.find((l: any) => l.rel === 'alternate')?.href || '';
      const published = entry.published?.$t || '';
      const content = entry.content?.$t || entry.summary?.$t || '';

      // Extract all image URLs from content
      const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
      let match;

      while ((match = imgRegex.exec(content)) !== null) {
        let imgUrl = match[1];

        if (
          imgUrl.includes('blogger.com/img/icon') ||
          imgUrl.includes('blank.gif') ||
          imgUrl.includes('pixel.gif') ||
          imgUrl.includes('spacer.gif')
        ) {
          continue;
        }

        const highRes = imgUrl
          .replace(/\/s[0-9]+(-[a-z])?\//g, '/s1600/')
          .replace(/\/w[0-9]+(-[a-z])?\//g, '/s1600/');

        const thumbnail = imgUrl
          .replace(/\/s[0-9]+(-[a-z])?\//g, '/s400/')
          .replace(/\/w[0-9]+(-[a-z])?\//g, '/s400/');

        images.push({ url: highRes, title: postTitle, thumbnail, postUrl, postTitle, published });
      }

      // Check for media$thumbnail
      if (entry.media$thumbnail) {
        const thumbs = Array.isArray(entry.media$thumbnail)
          ? entry.media$thumbnail
          : [entry.media$thumbnail];

        for (const thumb of thumbs) {
          if (thumb.url) {
            const imgUrl = thumb.url
              .replace(/\/s[0-9]+(-[a-z])?\//g, '/s1600/')
              .replace(/\/w[0-9]+(-[a-z])?\//g, '/s1600/');

            const alreadyExists = images.some((img) => {
              const base1 = img.url.split('/').pop()?.split('?')[0];
              const base2 = imgUrl.split('/').pop()?.split('?')[0];
              return base1 === base2;
            });

            if (!alreadyExists) {
              images.push({
                url: imgUrl,
                title: postTitle,
                thumbnail: thumb.url.replace(/\/s[0-9]+(-[a-z])?\//g, '/s400/'),
                postUrl,
                postTitle,
                published,
              });
            }
          }
        }
      }
    }

    // Deduplicate
    const uniqueImages = images.filter((img, index, self) =>
      index === self.findIndex((i) => {
        const path1 = img.url.split('/').pop()?.split('?')[0];
        const path2 = i.url.split('/').pop()?.split('?')[0];
        return path1 === path2;
      })
    );

    // Update image count in Supabase
    await supabase
      .from('BloggerSite')
      .update({ imageCount: uniqueImages.length })
      .eq('id', id);

    return NextResponse.json({
      success: true,
      blogName: site.name,
      blogUrl: site.blogUrl,
      totalImages: uniqueImages.length,
      images: uniqueImages,
    });
  } catch (error) {
    console.error('Error fetching images:', error);
    return NextResponse.json(
      { success: false, message: 'ছবি আনতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}
