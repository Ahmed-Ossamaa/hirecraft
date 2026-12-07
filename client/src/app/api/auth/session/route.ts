import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AUTH_COOKIES } from '@/shared/constants/auth';

export async function GET() {
  const accessToken = (await cookies()).get(AUTH_COOKIES.ACCESS_TOKEN)?.value;
  const headers = { 'Cache-Control': 'private, no-store' };

  if (!accessToken) {
    return NextResponse.json(
      { message: 'No access token' },
      { status: 401, headers },
    );
  }

  return NextResponse.json({ accessToken }, { headers });
}
