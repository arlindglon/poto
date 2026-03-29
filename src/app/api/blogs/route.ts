import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { cookies } from 'next/headers';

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

// Helper to verify admin
async function verifyAdmin(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value;

  if (!token) return false;

  try {
    const decoded = JSON.parse(Buffer.from(token, 'base64').toString());
    return decoded.exp && decoded.exp > Date.now() && decoded.role === 'admin';
  } catch {
    return false;
  }
}

// GET /api/blogs - Get all blog sites (public)
export async function GET() {
  try {
    const { data: sites, error } = await supabase
      .from('BloggerSite')
      .select('*')
      .eq('isActive', true)
      .order('createdAt', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { success: false, message: 'ব্লগ সাইট লোড করতে সমস্যা হয়েছে' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, sites: sites || [] });
  } catch (error) {
    console.error('Error fetching blogs:', error);
    return NextResponse.json(
      { success: false, message: 'ব্লগ সাইট লোড করতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}

// POST /api/blogs - Add a new blog site (admin only)
export async function POST(request: Request) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: 'অনুমতি নেই' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, blogUrl, emailToPost } = body;

    if (!name || !blogUrl) {
      return NextResponse.json(
        { success: false, message: 'সাইটের নাম এবং URL আবশ্যক' },
        { status: 400 }
      );
    }

    // Normalize blog URL
    let normalizedUrl = blogUrl.trim();
    if (!normalizedUrl.startsWith('http')) {
      normalizedUrl = 'https://' + normalizedUrl;
    }

    // Check if blog already exists
    const { data: existing } = await supabase
      .from('BloggerSite')
      .select('id')
      .eq('blogUrl', normalizedUrl)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { success: false, message: 'এই ব্লগ সাইট আগেই যোগ করা হয়েছে' },
        { status: 409 }
      );
    }

    const { data: site, error } = await supabase
      .from('BloggerSite')
      .insert({
        name: name.trim(),
        blogUrl: normalizedUrl,
        emailToPost: emailToPost?.trim() || null,
        imageCount: 0,
        isActive: true,
      })
      .select()
      .single();

    if (error) {
      console.error('Insert error:', error);
      return NextResponse.json(
        { success: false, message: 'সাইট যোগ করতে সমস্যা হয়েছে' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'ব্লগ সাইট সফলভাবে যোগ হয়েছে',
      site,
    });
  } catch (error) {
    console.error('Error adding blog:', error);
    return NextResponse.json(
      { success: false, message: 'সার্ভার ত্রুটি ঘটেছে' },
      { status: 500 }
    );
  }
}
