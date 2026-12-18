export const dynamic = 'force-dynamic';
import { checkRateLimit, rateLimitResponse } from '@/lib/rate-limit';
import { memberLoginSchema, validateWithZod } from '@/lib/validation';
import { loginMember, ServiceError } from '@/services/auth.service';

export async function POST(request) {
  const rl = checkRateLimit(request, { prefix: 'member-login', limit: 10, windowMs: 15 * 60 * 1000 });
  if (rl.limited) return rateLimitResponse(rl.retryAfterSec);

  try {
    const body = await request.json();
    const { data, errorResponse } = validateWithZod(memberLoginSchema, body);
    if (errorResponse) return errorResponse;

    const result = await loginMember(data.email, data.password);
    return Response.json(result);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}
