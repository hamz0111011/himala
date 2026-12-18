import pool from '@/lib/db';
import { saveUploadedFile } from '@/lib/upload';
import { ServiceError } from '@/services/auth.service';

export async function listOrganization() {
  const result = await pool.query(
    `SELECT id, full_name, job_title, photo_url, region,
            additional_info, period_year, display_order, created_at
     FROM organization_structure
     ORDER BY display_order ASC, created_at ASC`
  );
  return result.rows;
}

export async function createOrganizationMember({
  full_name,
  job_title,
  region,
  additional_info,
  period_year,
  display_order,
  photoFile,
}) {
  if (!full_name) {
    throw new ServiceError('Nama lengkap wajib diisi.', 400);
  }
  if (!job_title) {
    throw new ServiceError('Jabatan wajib diisi.', 400);
  }

  let photoUrl = null;
  if (photoFile && photoFile.size > 0) {
    photoUrl = await saveUploadedFile(photoFile, 'org');
  }

  const result = await pool.query(
    `INSERT INTO organization_structure
       (full_name, job_title, region, additional_info, period_year, photo_url, display_order)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [full_name, job_title, region || null, additional_info || null, period_year || null, photoUrl, display_order || 0]
  );

  return { message: 'Berhasil ditambahkan.', data: result.rows[0] };
}

export async function updateOrganizationMember(id, {
  full_name,
  job_title,
  region,
  additional_info,
  period_year,
  display_order,
  photoFile,
}) {
  let photoUrl = null;
  if (photoFile && photoFile.size > 0) {
    photoUrl = await saveUploadedFile(photoFile, 'org');
  }

  const parsedOrder = display_order ? parseInt(display_order, 10) : null;

  const result = await pool.query(
    `UPDATE organization_structure SET
      full_name       = COALESCE($1, full_name),
      job_title       = COALESCE($2, job_title),
      region          = COALESCE($3, region),
      additional_info = COALESCE($4, additional_info),
      period_year     = COALESCE($5, period_year),
      display_order   = COALESCE($6, display_order),
      updated_at      = NOW()
      ${photoUrl ? ', photo_url = $8' : ''}
     WHERE id = $7
     RETURNING *`,
    photoUrl
      ? [full_name, job_title, region, additional_info, period_year, parsedOrder, id, photoUrl]
      : [full_name, job_title, region, additional_info, period_year, parsedOrder, id]
  );

  if (result.rows.length === 0) {
    throw new ServiceError('Data tidak ditemukan.', 404);
  }

  return { message: 'Berhasil diperbarui.', data: result.rows[0] };
}

export async function deleteOrganizationMember(id) {
  const result = await pool.query(
    'DELETE FROM organization_structure WHERE id = $1 RETURNING id, full_name',
    [id]
  );
  if (result.rows.length === 0) {
    throw new ServiceError('Data tidak ditemukan.', 404);
  }
  return { message: `${result.rows[0].full_name} berhasil dihapus.` };
}
