export const dynamic = 'force-dynamic';
import { checkRateLimit, rateLimitResponse } from '@/lib/rate-limit';
import { forgotPasswordSchema, validateWithZod } from '@/lib/validation';
import { requestPasswordReset } from '@/services/auth.service';

export async function POST(request) {
  const rl = checkRateLimit(request, { prefix: 'forgot-password', limit: 5, windowMs: 15 * 60 * 1000 });
  if (rl.limited) return rateLimitResponse(rl.retryAfterSec);

  try {
    const body = await request.json();
    const { data, errorResponse } = validateWithZod(forgotPasswordSchema, body);
    if (errorResponse) return errorResponse;

    const result = await requestPasswordReset(data.email);
    return Response.json(result);
  } catch (err) {
    console.error('forgot-password error:', err);
    return Response.json(
      { message: 'Gagal memproses permintaan. Pastikan konfigurasi email sudah benar.' },
      { status: 500 }
    );
  }
}
