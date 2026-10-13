export const dynamic = 'force-dynamic';
import pool from '@/lib/db';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

function getExt(filename) {
  const parts = filename.split('.');
  return parts.length > 1 ? `.${parts.pop()}` : '';
}

/**
 * POST /api/members/admin-add  (admin only)
 *
 * Menambahkan orang ke struktur organisasi tanpa membuat akun perakun.
 * Tidak memerlukan email atau password — admin menginput nama & jabatan langsung.
 * Status otomatis 'aktif' agar langsung tampil di halaman publik.
 */
export async function POST(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const formData = await request.formData();
    const full_name = formData.get('full_name')?.trim();
    const job_title = formData.get('job_title')?.trim();
    const region = formData.get('region')?.trim() || null;
    const additional_info = formData.get('additional_info')?.trim() || null;
    const period_year = formData.get('period_year')?.trim() || null;
    const photoFile = formData.get('photo');

    if (!full_name) {
      return Response.json({ message: 'Nama lengkap wajib diisi.' }, { status: 400 });
    }
    if (!job_title) {
      return Response.json({ message: 'Jabatan wajib diisi.' }, { status: 400 });
    }

    // Upload foto jika ada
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

    // Kolom is_admin_created membedakan antara entri manual admin vs akun perakun
    const result = await pool.query(
      `INSERT INTO members
         (full_name, job_title, region, additional_info, period_year, photo_url,
          status, is_admin_created)
       VALUES ($1, $2, $3, $4, $5, $6, 'aktif', true)
       RETURNING id, full_name, job_title, region, additional_info,
                 period_year, photo_url, status, created_at`,
      [full_name, job_title, region, additional_info, period_year, photo_url]
    );

    return Response.json(
      { message: 'Anggota berhasil ditambahkan.', member: result.rows[0] },
      { status: 201 }
    );
  } catch (err) {
    console.error('[admin-add]', err);
    if (err.message?.includes('is_admin_created')) {
      return Response.json(
        { message: 'Kolom is_admin_created belum ada. Jalankan file migrasi: backend/sql/migrate_admin_created.sql' },
        { status: 500 }
      );
    }
    return Response.json({ message: 'Terjadi kesalahan: ' + err.message }, { status: 500 });
  }
}
