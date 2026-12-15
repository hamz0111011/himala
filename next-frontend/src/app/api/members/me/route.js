export const dynamic = 'force-dynamic';
import pool from '@/lib/db';
import { verifyMember, unauthorized } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

function getExt(filename) {
  const parts = filename.split('.');
  return parts.length > 1 ? `.${parts.pop()}` : '';
}

// GET /api/members/me (member token)
export async function GET(request) {
  const member = verifyMember(request);
  if (!member) return unauthorized('Token tidak ditemukan, silakan login.');

  try {
    const result = await pool.query(
      `SELECT id, full_name, email, phone, region, campus, status, photo_url, job_title, additional_info, period_year, can_manage_news, created_at
       FROM members WHERE id = $1`,
      [member.id]
    );
    if (result.rows.length === 0) {
      return Response.json({ message: 'Anggota tidak ditemukan.' }, { status: 404 });
    }
    return Response.json(result.rows[0]);
  } catch (err) {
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
    const photoFile = formData.get('photo');

    if (!photoFile || photoFile.size === 0) {
      return Response.json({ message: 'Tidak ada file foto yang dikirim.' }, { status: 400 });
    }

    // Validasi tipe file
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(photoFile.type)) {
      return Response.json({ message: 'Format foto tidak didukung. Gunakan JPG, PNG, atau WebP.' }, { status: 400 });
    }

    // Validasi ukuran file (maks 3MB)
    const MAX_SIZE = 3 * 1024 * 1024;
    if (photoFile.size > MAX_SIZE) {
      return Response.json({ message: 'Ukuran foto maksimal 3MB.' }, { status: 400 });
    }

    const bytes = await photoFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `member-${member.id}-${Date.now()}${getExt(photoFile.name)}`;
    const uploadDir = join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, filename), buffer);

    const photo_url = `/uploads/${filename}`;

    const result = await pool.query(
      `UPDATE members SET photo_url = $1 WHERE id = $2
       RETURNING id, full_name, email, phone, region, campus, status, photo_url, job_title, additional_info, period_year, created_at`,
      [photo_url, member.id]
    );

    return Response.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal mengupload foto.' }, { status: 500 });
  }
}
