import { NextResponse } from 'next/server';

const ADMIN_CREDENTIALS = {
  email: 'mdshantosarker353@gmail.com',
  password: '#shant0s#',
  username: 'master',
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
      const token = Buffer.from(
        JSON.stringify({
          email: ADMIN_CREDENTIALS.email,
          username: ADMIN_CREDENTIALS.username,
          role: 'admin',
          exp: Date.now() + 24 * 60 * 60 * 1000,
        })
      ).toString('base64');

      const response = NextResponse.json({
        success: true,
        user: {
          email: ADMIN_CREDENTIALS.email,
          username: ADMIN_CREDENTIALS.username,
          role: 'admin',
        },
        token,
      });

      response.cookies.set('admin_token', token, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60,
        path: '/',
      });

      return response;
    }

    return NextResponse.json(
      { success: false, message: 'ইমেইল বা পাসওয়ার্ড ভুল হয়েছে' },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: 'সার্ভার ত্রুটি ঘটেছে' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const token = request.cookies.get('admin_token')?.value;

    if (!token) {
      return NextResponse.json({ success: false, authenticated: false });
    }

    const decoded = JSON.parse(Buffer.from(token, 'base64').toString());

    if (decoded.exp && decoded.exp > Date.now()) {
      return NextResponse.json({
        success: true,
        authenticated: true,
        user: {
          email: decoded.email,
          username: decoded.username,
          role: decoded.role,
        },
      });
    }

    return NextResponse.json({ success: false, authenticated: false });
  } catch {
    return NextResponse.json({ success: false, authenticated: false });
  }
}

export async function DELETE() {
  try {
    const response = NextResponse.json({ success: true });
    response.cookies.set('admin_token', '', {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });
    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: 'সার্ভার ত্রুটি' },
      { status: 500 }
    );
  }
}
