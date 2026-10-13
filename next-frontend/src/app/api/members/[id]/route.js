export const dynamic = 'force-dynamic';
import pool from '@/lib/db';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

function getExt(filename) {
  const parts = filename.split('.');
  return parts.length > 1 ? `.${parts.pop()}` : '';
}

// PUT /api/members/[id] (admin only)
export async function PUT(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { id } = await params;

  try {
    const formData = await request.formData();
    const full_name = formData.get('full_name');
    const phone = formData.get('phone');
    const region = formData.get('region');
    const status = formData.get('status');
    const job_title = formData.get('job_title');
    const additional_info = formData.get('additional_info');
    const period_year = formData.get('period_year');
    const photoFile = formData.get('photo');
    const can_manage_news_raw = formData.get('can_manage_news');

    // Konversi string 'true'/'false' ke boolean (atau null jika tidak dikirim)
    let can_manage_news = null;
    if (can_manage_news_raw !== null) {
      can_manage_news = can_manage_news_raw === 'true';
    }

    let photo_url = null;
    if (photoFile && photoFile.size > 0) {
      const bytes = await photoFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const filename = `member-${Date.now()}-${Math.round(Math.random() * 1e9)}${getExt(photoFile.name)}`;
      const uploadDir = join(process.cwd(), 'public', 'uploads');
      await mkdir(uploadDir, { recursive: true });
      await writeFile(join(uploadDir, filename), buffer);
      photo_url = `/uploads/${filename}`;
    }

    const result = await pool.query(
      `UPDATE members SET
        full_name = COALESCE($1, full_name),
        phone = COALESCE($2, phone),
        region = COALESCE($3, region),
        status = COALESCE($4, status),
        job_title = COALESCE($5, job_title),
        additional_info = COALESCE($6, additional_info),
        period_year = COALESCE($7, period_year),
        can_manage_news = COALESCE($8, can_manage_news)
        ${photo_url ? ', photo_url = $9' : ''}
       WHERE id = $${photo_url ? '10' : '9'}
       RETURNING id, full_name, email, phone, region, status, photo_url, job_title, additional_info, period_year, can_manage_news, created_at`,
      photo_url
        ? [full_name, phone, region, status, job_title, additional_info, period_year, can_manage_news, photo_url, id]
        : [full_name, phone, region, status, job_title, additional_info, period_year, can_manage_news, id]
    );

    if (result.rows.length === 0) {
      return Response.json({ message: 'Anggota tidak ditemukan.' }, { status: 404 });
    }
    return Response.json(result.rows[0]);
  } catch (err) {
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
    const result = await pool.query('DELETE FROM members WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return Response.json({ message: 'Anggota tidak ditemukan.' }, { status: 404 });
    }
    return Response.json({ message: 'Akun anggota berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal menghapus anggota.' }, { status: 500 });
  }
}
