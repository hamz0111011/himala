export const dynamic = 'force-dynamic';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { verifyAdmin, forbidden } from '@/lib/auth';

// GET /api/members (admin only)
export async function GET(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const result = await pool.query(
      `SELECT id, full_name, email, phone, region, status, photo_url, job_title, additional_info, period_year, can_manage_news, COALESCE(is_admin_created, false) as is_admin_created, created_at
       FROM members ORDER BY created_at DESC`
    );
    return Response.json(result.rows);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal mengambil daftar anggota.' }, { status: 500 });
  }
}

// POST /api/members — PUBLIK: registrasi mandiri anggota baru (status awal: pending)
export async function POST(request) {
  try {
    const body = await request.json();
    const { full_name, email, phone, region, campus, password, confirm_password, job_title } = body;

    if (!full_name || !email || !password) {
      return Response.json({ message: 'Nama, email, dan password wajib diisi.' }, { status: 400 });
    }
    if (password.length < 6) {
      return Response.json({ message: 'Password minimal 6 karakter.' }, { status: 400 });
    }
    if (confirm_password !== undefined && password !== confirm_password) {
      return Response.json({ message: 'Konfirmasi password tidak cocok.' }, { status: 400 });
    }

    const existing = await pool.query('SELECT id FROM members WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return Response.json({ message: 'Email sudah terdaftar. Silakan gunakan email lain.' }, { status: 409 });
    }

    const password_hash = await bcrypt.hash(password, 10);

    // Status default adalah 'pending' — harus diaktifkan oleh admin sebelum bisa login
    const result = await pool.query(
      `INSERT INTO members (full_name, email, phone, region, campus, password_hash, job_title, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
       RETURNING id, full_name, email, status, created_at`,
      [full_name, email, phone || null, region || null, campus || null, password_hash, job_title || null]
    );

    return Response.json(
      { message: 'Pendaftaran berhasil! Akun Anda sedang menunggu verifikasi admin.', member: result.rows[0] },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}
