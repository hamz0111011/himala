export const dynamic = 'force-dynamic';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { ServiceError } from '@/services/auth.service';
import { listOrganization, createOrganizationMember } from '@/services/organization.service';

// GET /api/organization — PUBLIK
export async function GET() {
  try {
    const data = await listOrganization();
    return Response.json(data);
  } catch (err) {
    console.error('[organization GET]', err);
    return Response.json({ message: 'Gagal mengambil data struktur organisasi.' }, { status: 500 });
  }
}

// POST /api/organization — ADMIN ONLY
export async function POST(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const formData = await request.formData();
    const result = await createOrganizationMember({
      full_name: formData.get('full_name')?.trim(),
      job_title: formData.get('job_title')?.trim(),
      region: formData.get('region')?.trim() || null,
      additional_info: formData.get('additional_info')?.trim() || null,
      period_year: formData.get('period_year')?.trim() || null,
      display_order: parseInt(formData.get('display_order'), 10) || 0,
      photoFile: formData.get('photo'),
    });
    return Response.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error('[organization POST]', err);
    return Response.json({ message: 'Terjadi kesalahan: ' + err.message }, { status: 500 });
  }
}
