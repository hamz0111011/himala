export const dynamic = 'force-dynamic';
import { listPublicMembers } from '@/services/members.service';

// GET /api/members/public — anggota aktif (publik)
export async function GET() {
  try {
    const members = await listPublicMembers();
    return Response.json(members);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal mengambil daftar anggota.' }, { status: 500 });
  }
}
