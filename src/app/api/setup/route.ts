import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/setup - Check if table exists
export async function GET() {
  try {
    const { error: queryError } = await supabase
      .from('BloggerSite')
      .select('id')
      .limit(1);

    if (!queryError) {
      return NextResponse.json({
        success: true,
        message: 'টেবিল ইতিমধ্যে বিদ্যমান ✅',
        tableExists: true,
      });
    }

    return NextResponse.json({
      success: false,
      message: 'টেবিল তৈরি করা হয়নি',
      tableExists: false,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'সেটআপ ত্রুটি', error: String(error) },
      { status: 500 }
    );
  }
}
