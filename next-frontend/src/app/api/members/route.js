export const dynamic = 'force-dynamic';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { memberRegisterSchema, validateWithZod } from '@/lib/validation';
import { ServiceError } from '@/services/auth.service';
import { listMembers, registerMember } from '@/services/members.service';
import { logAdminActivity } from '@/services/audit.service';

// GET /api/members (admin only)
export async function GET(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const members = await listMembers();
    return Response.json(members);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal mengambil daftar anggota.' }, { status: 500 });
  }
}

// POST /api/members — PUBLIK: registrasi mandiri anggota baru (status awal: pending)
export async function POST(request) {
  try {
    const body = await request.json();
    const { data, errorResponse } = validateWithZod(memberRegisterSchema, body);
    if (errorResponse) return errorResponse;

    const result = await registerMember(data);
    return Response.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof ServiceError) {
      return Response.json({ message: err.message }, { status: err.status });
    }
    console.error(err);
    return Response.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}
