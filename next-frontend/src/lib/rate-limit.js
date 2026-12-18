/**
 * In-memory sliding-window rate limiter untuk endpoint sensitif (login, reset password).
 * Catatan: pada deployment multi-instance/serverless, tiap instance punya memori sendiri;
 * untuk skala besar dapat diganti ke Redis/Upstash tanpa mengubah signature fungsi ini.
 */
const store = new Map();

const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let lastCleanup = Date.now();

function cleanupExpired(now, windowMs) {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  for (const [key, timestamps] of store.entries()) {
    const valid = timestamps.filter((t) => now - t < windowMs);
    if (valid.length === 0) {
      store.delete(key);
    } else {
      store.set(key, valid);
    }
  }
}

/**
 * Ekstrak IP klien dari header request.
 * @param {Request} request
 * @returns {string}
 */
export function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

/**
 * Cek apakah request melebihi batas rate limit.
 * @param {Request} request
 * @param {object} options
 * @param {string} options.prefix - Prefix unik per endpoint
 * @param {number} [options.limit=10] - Maksimum request per jendela waktu
 * @param {number} [options.windowMs=900000] - Jendela waktu dalam ms (default 15 menit)
 * @returns {{ limited: boolean, retryAfterSec: number }}
 */
export function checkRateLimit(request, { prefix, limit = 10, windowMs = 15 * 60 * 1000 }) {
  const now = Date.now();
  cleanupExpired(now, windowMs);

  const ip = getClientIp(request);
  const key = `${prefix}:${ip}`;
  const timestamps = (store.get(key) || []).filter((t) => now - t < windowMs);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(key, timestamps);
    return { limited: true, retryAfterSec };
  }

  timestamps.push(now);
  store.set(key, timestamps);
  return { limited: false, retryAfterSec: 0 };
}

/**
 * Buat response 429 Too Many Requests.
 */
export function rateLimitResponse(retryAfterSec) {
  return Response.json(
    { message: `Terlalu banyak percobaan. Silakan coba lagi dalam ${Math.ceil(retryAfterSec / 60)} menit.` },
    {
      status: 429,
      headers: { 'Retry-After': String(retryAfterSec) },
    }
  );
}
