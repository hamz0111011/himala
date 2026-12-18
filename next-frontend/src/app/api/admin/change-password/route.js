export const dynamic = 'force-dynamic';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { changeAdminPasswordSchema, validateWithZod } from '@/lib/validation';
import { changeAdminPassword, ServiceError } from '@/services/auth.service';
import { logAdminActivity } from '@/services/audit.service';

// POST /api/admin/change-password (admin only)
export async function POST(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const body = await request.json();
    const { data, errorResponse } = validateWithZod(changeAdminPasswordSchema, body);
    if (errorResponse) return errorResponse;

    const result = await changeAdminPassword(admin.id, data.currentPassword, data.newPassword);
    await logAdminActivity({
      adminId: admin.id,
      adminUsername: admin.username,
      action: 'CHANGE_ADMIN_PASSWORD',
      targetType: 'admin',
      targetId: admin.id,
    });
    return Response.json(result);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error('[admin/change-password]', err);
    return Response.json({ message: 'Gagal memperbarui password admin.' }, { status: 500 });
  }
}
