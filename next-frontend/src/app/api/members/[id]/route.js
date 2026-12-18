export const dynamic = 'force-dynamic';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { ServiceError } from '@/services/auth.service';
import { updateMember, deleteMember } from '@/services/members.service';
import { logAdminActivity } from '@/services/audit.service';

// PUT /api/members/[id] (admin only)
export async function PUT(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { id } = await params;

  try {
    const formData = await request.formData();
    const canManageNewsRaw = formData.get('can_manage_news');
    const can_manage_news = canManageNewsRaw !== null ? canManageNewsRaw === 'true' : null;

    const updated = await updateMember(id, {
      full_name: formData.get('full_name'),
      phone: formData.get('phone'),
      region: formData.get('region'),
      status: formData.get('status'),
      job_title: formData.get('job_title'),
      additional_info: formData.get('additional_info'),
      period_year: formData.get('period_year'),
      can_manage_news,
      photoFile: formData.get('photo'),
    });
    await logAdminActivity({
      adminId: admin.id,
      adminUsername: admin.username,
      action: 'UPDATE_MEMBER',
      targetType: 'member',
      targetId: id,
      details: updated.full_name,
    });
    return Response.json(updated);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Gagal memperbarui data anggota.' }, { status: 500 });
  }
}

// DELETE /api/members/[id] (admin only)
export async function DELETE(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { id } = await params;

  try {
    const result = await deleteMember(id);
    await logAdminActivity({
      adminId: admin.id,
      adminUsername: admin.username,
      action: 'DELETE_MEMBER',
      targetType: 'member',
      targetId: id,
    });
    return Response.json(result);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Gagal menghapus anggota.' }, { status: 500 });
  }
}
