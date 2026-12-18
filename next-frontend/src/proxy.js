import { NextResponse } from 'next/server';
import { getAllowedOrigins, isProd } from '@/lib/config';

export function proxy(request) {
  const origin = request.headers.get('origin');
  const allowedOrigins = getAllowedOrigins();

  // Request same-origin (tanpa header Origin) atau server-to-server diizinkan langsung
  if (!origin) {
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, { status: 204 });
    }
    return NextResponse.next();
  }

  const isAllowed = allowedOrigins.includes(origin) || (!isProd && origin.startsWith('http://localhost:'));

  if (!isAllowed) {
    return NextResponse.json(
      { message: 'Origin tidak diizinkan oleh kebijakan CORS.' },
      { status: 403 }
    );
  }

  const corsHeaders = {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };

  if (request.method === 'OPTIONS') {
    return new NextResponse(null, { status: 204, headers: corsHeaders });
  }

  const response = NextResponse.next();
  for (const [key, value] of Object.entries(corsHeaders)) {
    response.headers.set(key, value);
  }
  return response;
}

export const config = {
  matcher: '/api/:path*',
};
