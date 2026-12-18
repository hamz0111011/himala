export const dynamic = 'force-dynamic';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { listAdminActivityLogs } from '@/services/audit.service';

// GET /api/admin/logs?page=1&limit=20 (admin only)
export async function GET(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page'), 10) || 1;
  const limit = parseInt(searchParams.get('limit'), 10) || 20;

  const result = await listAdminActivityLogs({ page, limit });
  return Response.json(result);
}
