export const dynamic = 'force-dynamic';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { settingsUpdateSchema, validateWithZod } from '@/lib/validation';
import { getAllSettings, updateSettings } from '@/services/settings.service';
import { logAdminActivity } from '@/services/audit.service';

// GET /api/settings (publik)
export async function GET() {
  try {
    const settings = await getAllSettings();
    return Response.json(settings);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal mengambil pengaturan.' }, { status: 500 });
  }
}

// PUT /api/settings (admin only)
export async function PUT(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const body = await request.json();
    const { data: settings, errorResponse } = validateWithZod(settingsUpdateSchema, body);
    if (errorResponse) return errorResponse;

    const result = await updateSettings(settings);
    await logAdminActivity({
      adminId: admin.id,
      adminUsername: admin.username,
      action: 'UPDATE_SETTINGS',
      targetType: 'settings',
      details: `Memperbarui ${Object.keys(settings).length} pengaturan`,
    });
    return Response.json(result);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal memperbarui pengaturan.' }, { status: 500 });
  }
}
