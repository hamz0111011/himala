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
 * PUT /api/organization/[id] — ADMIN ONLY
 * Edit data orang di struktur organisasi.
 */
export async function PUT(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { id } = await params;

  try {
    const formData = await request.formData();
    const full_name       = formData.get('full_name')?.trim() || null;
    const job_title       = formData.get('job_title')?.trim() || null;
    const region          = formData.get('region')?.trim() || null;
    const additional_info = formData.get('additional_info')?.trim() || null;
    const period_year     = formData.get('period_year')?.trim() || null;
    const display_order   = formData.get('display_order');
    const photoFile       = formData.get('photo');

    // Upload foto jika ada file baru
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
      `UPDATE organization_structure SET
        full_name       = COALESCE($1, full_name),
        job_title       = COALESCE($2, job_title),
        region          = COALESCE($3, region),
        additional_info = COALESCE($4, additional_info),
        period_year     = COALESCE($5, period_year),
        display_order   = COALESCE($6, display_order),
        updated_at      = NOW()
        ${photo_url ? ', photo_url = $8' : ''}
       WHERE id = $7
       RETURNING *`,
      photo_url
        ? [full_name, job_title, region, additional_info, period_year,
           display_order ? parseInt(display_order) : null, id, photo_url]
        : [full_name, job_title, region, additional_info, period_year,
           display_order ? parseInt(display_order) : null, id]
    );

    if (result.rows.length === 0) {
      return Response.json({ message: 'Data tidak ditemukan.' }, { status: 404 });
    }

    return Response.json({ message: 'Berhasil diperbarui.', data: result.rows[0] });
  } catch (err) {
    console.error('[organization PUT]', err);
    return Response.json({ message: 'Gagal memperbarui: ' + err.message }, { status: 500 });
  }
}

/**
 * DELETE /api/organization/[id] — ADMIN ONLY
 * Hapus orang dari struktur organisasi.
 */
export async function DELETE(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { id } = await params;

  try {
    const result = await pool.query(
      'DELETE FROM organization_structure WHERE id = $1 RETURNING id, full_name',
      [id]
    );
    if (result.rows.length === 0) {
      return Response.json({ message: 'Data tidak ditemukan.' }, { status: 404 });
    }
    return Response.json({ message: `${result.rows[0].full_name} berhasil dihapus.` });
  } catch (err) {
    console.error('[organization DELETE]', err);
    return Response.json({ message: 'Gagal menghapus: ' + err.message }, { status: 500 });
  }
}
