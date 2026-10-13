export const dynamic = 'force-dynamic';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';

export async function POST(request) {
  try {
    const { token, password } = await request.json();

    if (!token || !password) {
      return Response.json(
        { message: 'Token dan password baru wajib diisi.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return Response.json(
        { message: 'Password minimal 6 karakter.' },
        { status: 400 }
      );
    }

    // Cari token yang valid
    const result = await pool.query(
      `SELECT prt.member_id, prt.expires_at, m.status
       FROM password_reset_tokens prt
       JOIN members m ON m.id = prt.member_id
       WHERE prt.token = $1`,
      [token]
    );

    const row = result.rows[0];

    if (!row) {
      return Response.json(
        { message: 'Link reset tidak valid atau sudah digunakan.' },
        { status: 400 }
      );
    }

    // Cek apakah token sudah kedaluwarsa
    if (new Date() > new Date(row.expires_at)) {
      await pool.query('DELETE FROM password_reset_tokens WHERE token = $1', [token]);
      return Response.json(
        { message: 'Link reset sudah kedaluwarsa. Minta link baru.' },
        { status: 400 }
      );
    }

    if (row.status !== 'aktif') {
      return Response.json(
        { message: 'Akun tidak aktif. Hubungi admin.' },
        { status: 403 }
      );
    }

    // Hash password baru
    const password_hash = await bcrypt.hash(password, 10);

    // Update password di tabel members
    await pool.query(
      'UPDATE members SET password_hash = $1 WHERE id = $2',
      [password_hash, row.member_id]
    );

    // Hapus token (one-time use)
    await pool.query('DELETE FROM password_reset_tokens WHERE token = $1', [token]);

    return Response.json({
      message: 'Password berhasil diperbarui. Silakan login dengan password baru.',
    });
  } catch (err) {
    console.error('reset-password error:', err);
    return Response.json(
      { message: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
