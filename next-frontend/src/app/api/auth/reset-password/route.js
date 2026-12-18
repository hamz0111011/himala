export const dynamic = 'force-dynamic';
import { checkRateLimit, rateLimitResponse } from '@/lib/rate-limit';
import { resetPasswordSchema, validateWithZod } from '@/lib/validation';
import { resetMemberPassword, ServiceError } from '@/services/auth.service';

export async function POST(request) {
  const rl = checkRateLimit(request, { prefix: 'reset-password', limit: 10, windowMs: 15 * 60 * 1000 });
  if (rl.limited) return rateLimitResponse(rl.retryAfterSec);

  try {
    const body = await request.json();
    const { data, errorResponse } = validateWithZod(resetPasswordSchema, body);
    if (errorResponse) return errorResponse;

    const result = await resetMemberPassword(data.token, data.password);
    return Response.json(result);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error('reset-password error:', err);
    return Response.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}
