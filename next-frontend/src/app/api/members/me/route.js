export const dynamic = 'force-dynamic';
import { verifyMember, unauthorized } from '@/lib/auth';
import { ServiceError } from '@/services/auth.service';
import { getMemberProfile, updateMemberPhoto } from '@/services/members.service';

// GET /api/members/me (member token)
export async function GET(request) {
  const member = verifyMember(request);
  if (!member) return unauthorized('Token tidak ditemukan, silakan login.');

  try {
    const profile = await getMemberProfile(member.id);
    return Response.json(profile);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Gagal mengambil data profil.' }, { status: 500 });
  }
}

// PATCH /api/members/me — upload/ganti foto profil (member token)
export async function PATCH(request) {
  const member = verifyMember(request);
  if (!member) return unauthorized('Token tidak ditemukan, silakan login.');

  try {
    const formData = await request.formData();
    const updated = await updateMemberPhoto(member.id, formData.get('photo'));
    return Response.json(updated);
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Gagal mengupload foto.' }, { status: 500 });
  }
}
