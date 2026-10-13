export const dynamic = 'force-dynamic';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '@/lib/db';

export async function POST(request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return Response.json({ message: 'Username dan password wajib diisi.' }, { status: 400 });
    }

    const result = await pool.query('SELECT * FROM admins WHERE username = $1', [username]);
    const admin = result.rows[0];

    if (!admin) {
      return Response.json({ message: 'Username atau password salah.' }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
      return Response.json({ message: 'Username atau password salah.' }, { status: 401 });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    return Response.json({
      token,
      admin: { id: admin.id, username: admin.username, name: admin.name },
    });
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}
