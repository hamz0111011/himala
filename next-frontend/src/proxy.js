import { NextResponse } from 'next/server';
import { getAllowedOrigins, isProd } from '@/lib/config';

function getRequestOrigin(request) {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const host = forwardedHost || request.headers.get('host');
  if (!host) return request.nextUrl.origin;

  const forwardedProto = request.headers.get('x-forwarded-proto');
  const proto = forwardedProto
    ? forwardedProto.split(',')[0].trim()
    : request.nextUrl.protocol.replace(':', '') || 'https';

  return `${proto}://${host}`;
}

export function proxy(request) {
  const origin = request.headers.get('origin');

  // Request tanpa header Origin (server-to-server / curl / GET same-origin)
  if (!origin) {
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, { status: 204 });
    }
    return NextResponse.next();
  }

  const normalizedOrigin = origin.replace(/\/+$/, '');
  const currentOrigin = getRequestOrigin(request);
  const isSameOrigin =
    normalizedOrigin === currentOrigin || normalizedOrigin === request.nextUrl.origin;

  const allowedOrigins = getAllowedOrigins();
  const isAllowed =
    isSameOrigin ||
    allowedOrigins.includes(normalizedOrigin) ||
    (!isProd && normalizedOrigin.startsWith('http://localhost:'));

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
