export const isProd = process.env.NODE_ENV === 'production';
export const isDev = !isProd;

/**
 * Daftar origin yang diizinkan untuk CORS pada endpoint /api/*.
 * Di production membaca ALLOWED_ORIGINS (dipisah koma) dan FRONTEND_URL.
 */
export function getAllowedOrigins() {
  const configured = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (process.env.FRONTEND_URL) {
    configured.push(process.env.FRONTEND_URL.trim().replace(/\/+$/, ''));
  }

  if (isDev) {
    configured.push('http://localhost:3000', 'http://127.0.0.1:3000');
  }

  return Array.from(new Set(configured));
}
