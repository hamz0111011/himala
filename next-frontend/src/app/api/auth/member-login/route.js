export const dynamic = 'force-dynamic';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '@/lib/db';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return Response.json({ message: 'Email dan password wajib diisi.' }, { status: 400 });
    }

    const result = await pool.query('SELECT * FROM members WHERE email = $1', [email]);
    const member = result.rows[0];

    if (!member) {
      return Response.json({ message: 'Email atau password salah.' }, { status: 401 });
    }

    if (member.status !== 'aktif') {
      return Response.json({ message: 'Akun Anda tidak aktif. Silakan hubungi admin.' }, { status: 403 });
    }

    const valid = await bcrypt.compare(password, member.password_hash);
    if (!valid) {
      return Response.json({ message: 'Email atau password salah.' }, { status: 401 });
    }

    const token = jwt.sign(
      { id: member.id, email: member.email, role: 'member' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    return Response.json({
      token,
      member: {
        id: member.id,
        full_name: member.full_name,
        email: member.email,
        job_title: member.job_title,
        photo_url: member.photo_url,
      },
    });
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}
