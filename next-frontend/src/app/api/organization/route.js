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
 * GET /api/organization — PUBLIK
 * Ambil semua data struktur organisasi untuk ditampilkan di halaman publik.
 */
export async function GET() {
  try {
    const result = await pool.query(
      `SELECT id, full_name, job_title, photo_url, region,
              additional_info, period_year, display_order, created_at
       FROM organization_structure
       ORDER BY display_order ASC, created_at ASC`
    );
    return Response.json(result.rows);
  } catch (err) {
    console.error('[organization GET]', err);
    return Response.json({ message: 'Gagal mengambil data struktur organisasi.' }, { status: 500 });
  }
}

/**
 * POST /api/organization — ADMIN ONLY
 * Tambah orang baru ke struktur organisasi.
 */
export async function POST(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const formData = await request.formData();
    const full_name       = formData.get('full_name')?.trim();
    const job_title       = formData.get('job_title')?.trim();
    const region          = formData.get('region')?.trim() || null;
    const additional_info = formData.get('additional_info')?.trim() || null;
    const period_year     = formData.get('period_year')?.trim() || null;
    const display_order   = parseInt(formData.get('display_order')) || 0;
    const photoFile       = formData.get('photo');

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
      const filename = `org-${Date.now()}-${Math.round(Math.random() * 1e9)}${getExt(photoFile.name)}`;
      const uploadDir = join(process.cwd(), 'public', 'uploads');
      await mkdir(uploadDir, { recursive: true });
      await writeFile(join(uploadDir, filename), buffer);
      photo_url = `/uploads/${filename}`;
    }

    const result = await pool.query(
      `INSERT INTO organization_structure
         (full_name, job_title, region, additional_info, period_year, photo_url, display_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [full_name, job_title, region, additional_info, period_year, photo_url, display_order]
    );

    return Response.json(
      { message: 'Berhasil ditambahkan.', data: result.rows[0] },
      { status: 201 }
    );
  } catch (err) {
    console.error('[organization POST]', err);
    return Response.json({ message: 'Terjadi kesalahan: ' + err.message }, { status: 500 });
  }
}
