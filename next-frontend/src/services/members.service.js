import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { saveUploadedFile } from '@/lib/upload';
import { ServiceError } from '@/services/auth.service';

export async function listMembers() {
  const result = await pool.query(
    `SELECT id, full_name, email, phone, region, status, photo_url, job_title, additional_info, period_year, can_manage_news, COALESCE(is_admin_created, false) as is_admin_created, created_at
     FROM members ORDER BY created_at DESC`
  );
  return result.rows;
}

export async function listPublicMembers() {
  const result = await pool.query(
    `SELECT id, full_name, photo_url, job_title, additional_info, region, period_year
     FROM members
     WHERE status = 'aktif'
     ORDER BY created_at ASC`
  );
  return result.rows;
}

export async function registerMember({ full_name, email, phone, region, campus, password, job_title }) {
  const existing = await pool.query('SELECT id FROM members WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    throw new ServiceError('Email sudah terdaftar. Silakan gunakan email lain.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO members (full_name, email, phone, region, campus, password_hash, job_title, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
     RETURNING id, full_name, email, status, created_at`,
    [full_name, email, phone || null, region || null, campus || null, passwordHash, job_title || null]
  );

  return {
    message: 'Pendaftaran berhasil! Akun Anda sedang menunggu verifikasi admin.',
    member: result.rows[0],
  };
}

export async function adminAddMember({ full_name, job_title, region, additional_info, period_year, photoFile }) {
  if (!full_name) {
    throw new ServiceError('Nama lengkap wajib diisi.', 400);
  }
  if (!job_title) {
    throw new ServiceError('Jabatan wajib diisi.', 400);
  }

  let photoUrl = null;
  if (photoFile && photoFile.size > 0) {
    photoUrl = await saveUploadedFile(photoFile, 'member');
  }

  const result = await pool.query(
    `INSERT INTO members
       (full_name, job_title, region, additional_info, period_year, photo_url, status, is_admin_created)
     VALUES ($1, $2, $3, $4, $5, $6, 'aktif', true)
     RETURNING id, full_name, job_title, region, additional_info, period_year, photo_url, status, created_at`,
    [full_name, job_title, region || null, additional_info || null, period_year || null, photoUrl]
  );

  return { message: 'Anggota berhasil ditambahkan.', member: result.rows[0] };
}

export async function updateMember(id, {
  full_name,
  phone,
  region,
  status,
  job_title,
  additional_info,
  period_year,
  can_manage_news,
  photoFile,
}) {
  let photoUrl = null;
  if (photoFile && photoFile.size > 0) {
    photoUrl = await saveUploadedFile(photoFile, 'member');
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
      ${photoUrl ? ', photo_url = $9' : ''}
     WHERE id = $${photoUrl ? '10' : '9'}
     RETURNING id, full_name, email, phone, region, status, photo_url, job_title, additional_info, period_year, can_manage_news, created_at`,
    photoUrl
      ? [full_name, phone, region, status, job_title, additional_info, period_year, can_manage_news, photoUrl, id]
      : [full_name, phone, region, status, job_title, additional_info, period_year, can_manage_news, id]
  );

  if (result.rows.length === 0) {
    throw new ServiceError('Anggota tidak ditemukan.', 404);
  }
  return result.rows[0];
}

export async function deleteMember(id) {
  const result = await pool.query('DELETE FROM members WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) {
    throw new ServiceError('Anggota tidak ditemukan.', 404);
  }
  return { message: 'Akun anggota berhasil dihapus.' };
}

export async function getMemberProfile(memberId) {
  const result = await pool.query(
    `SELECT id, full_name, email, phone, region, campus, status, photo_url, job_title, additional_info, period_year, can_manage_news, created_at
     FROM members WHERE id = $1`,
    [memberId]
  );
  if (result.rows.length === 0) {
    throw new ServiceError('Anggota tidak ditemukan.', 404);
  }
  return result.rows[0];
}

export async function updateMemberPhoto(memberId, photoFile) {
  if (!photoFile || photoFile.size === 0) {
    throw new ServiceError('Tidak ada file foto yang dikirim.', 400);
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(photoFile.type)) {
    throw new ServiceError('Format foto tidak didukung. Gunakan JPG, PNG, atau WebP.', 400);
  }

  const MAX_SIZE = 3 * 1024 * 1024;
  if (photoFile.size > MAX_SIZE) {
    throw new ServiceError('Ukuran foto maksimal 3MB.', 400);
  }

  const photoUrl = await saveUploadedFile(photoFile, `member-${memberId}`);

  const result = await pool.query(
    `UPDATE members SET photo_url = $1 WHERE id = $2
     RETURNING id, full_name, email, phone, region, campus, status, photo_url, job_title, additional_info, period_year, created_at`,
    [photoUrl, memberId]
  );

  return result.rows[0];
}
