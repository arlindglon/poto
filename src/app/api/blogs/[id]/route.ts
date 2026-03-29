import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { cookies } from 'next/headers';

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

// DELETE /api/blogs/[id] - Remove a blog site (admin only)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: 'অনুমতি নেই' },
        { status: 403 }
      );
    }

    const { id } = await params;

    const { data: site, error } = await supabase
      .from('BloggerSite')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Delete error:', error);
      return NextResponse.json(
        { success: false, message: 'ব্লগ সাইট মুছে ফেলতে সমস্যা হয়েছে' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'ব্লগ সাইট সফলভাবে মুছে ফেলা হয়েছে',
      site,
    });
  } catch (error) {
    console.error('Error deleting blog:', error);
    return NextResponse.json(
      { success: false, message: 'ব্লগ সাইট মুছে ফেলতে সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}
