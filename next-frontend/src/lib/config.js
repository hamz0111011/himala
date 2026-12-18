export const isProd = process.env.NODE_ENV === 'production';
export const isDev = !isProd;

/**
 * Daftar origin lintas-domain yang diizinkan untuk CORS pada endpoint /api/*.
 * Di production membaca ALLOWED_ORIGINS (dipisah koma), FRONTEND_URL, dan RAILWAY_PUBLIC_DOMAIN.
 */
export function getAllowedOrigins() {
  const configured = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (process.env.FRONTEND_URL) {
    configured.push(process.env.FRONTEND_URL.trim().replace(/\/+$/, ''));
  }

  if (process.env.RAILWAY_PUBLIC_DOMAIN) {
    configured.push(`https://${process.env.RAILWAY_PUBLIC_DOMAIN.trim()}`);
  }

  if (isDev) {
    configured.push('http://localhost:3000', 'http://127.0.0.1:3000');
  }

  return Array.from(new Set(configured));
}
