export const dynamic = 'force-dynamic';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { ServiceError } from '@/services/auth.service';
import { updateOrganizationMember, deleteOrganizationMember } from '@/services/organization.service';

// PUT /api/organization/[id] — ADMIN ONLY
export async function PUT(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { id } = await params;

  try {
    const formData = await request.formData();
    const result = await updateOrganizationMember(id, {
      full_name: formData.get('full_name')?.trim() || null,
      job_title: formData.get('job_title')?.trim() || null,
      region: formData.get('region')?.trim() || null,
      additional_info: formData.get('additional_info')?.trim() || null,
      period_year: formData.get('period_year')?.trim() || null,
      display_order: formData.get('display_order'),
      photoFile: formData.get('photo'),
    });
    return Response.json(result);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error('[organization PUT]', err);
    return Response.json({ message: 'Gagal memperbarui: ' + err.message }, { status: 500 });
  }
}

// DELETE /api/organization/[id] — ADMIN ONLY
export async function DELETE(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { id } = await params;

  try {
    const result = await deleteOrganizationMember(id);
    return Response.json(result);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error('[organization DELETE]', err);
    return Response.json({ message: 'Gagal menghapus: ' + err.message }, { status: 500 });
  }
}
