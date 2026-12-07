import { NextResponse } from 'next/server';
import { loginSchema } from '@/schemas/exhibitSchema';
import { createSessionValue, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input.', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const expectedEmail = process.env.CURATOR_EMAIL || 'curator@museum.edu';
    const expectedPassword = process.env.CURATOR_PASSWORD || 'curator123';

    if (
      parsed.data.email !== expectedEmail ||
      parsed.data.password !== expectedPassword
    ) {
      return NextResponse.json(
        { error: 'Invalid curator email or password.' },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      message: 'Login successful',
      user: { email: expectedEmail, role: 'curator' },
    });

    response.cookies.set(SESSION_COOKIE_NAME, createSessionValue(expectedEmail), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 500 });
  }
}
