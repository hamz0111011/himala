export const dynamic = 'force-dynamic';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import pool from '@/lib/db';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return Response.json({ message: 'Email wajib diisi.' }, { status: 400 });
    }

    // Cari member berdasarkan email
    const result = await pool.query(
      'SELECT id, full_name, status FROM members WHERE email = $1',
      [email]
    );
    const member = result.rows[0];

    // Selalu kembalikan pesan sukses (keamanan: jangan bocorkan apakah email terdaftar)
    if (!member || member.status !== 'aktif') {
      return Response.json({
        message: 'Jika email terdaftar, link reset password akan dikirimkan ke email tersebut.',
      });
    }

    // Hapus token lama milik member ini jika ada
    await pool.query(
      'DELETE FROM password_reset_tokens WHERE member_id = $1',
      [member.id]
    );

    // Generate token acak 64 karakter hex
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 jam

    // Simpan token ke database
    await pool.query(
      'INSERT INTO password_reset_tokens (member_id, token, expires_at) VALUES ($1, $2, $3)',
      [member.id, token, expiresAt]
    );

    // Buat link reset
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const resetLink = `${frontendUrl}/login/reset-password?token=${token}`;

    // Kirim email
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"Organisasi" <no-reply@example.com>',
      to: email,
      subject: 'Reset Password Akun Anggota',
      html: `
        <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:560px;margin:0 auto;padding:0;background:#f9fafb;">
          <div style="background:linear-gradient(135deg,#047857,#10B981);padding:40px 40px 50px;border-radius:16px 16px 0 0;text-align:center;">
            <h1 style="color:#fff;margin:0;font-size:26px;font-weight:800;">Reset Password</h1>
            <p style="color:rgba(255,255,255,0.85);margin:10px 0 0;font-size:15px;">Akun Anggota Organisasi BBPVP Medan</p>
          </div>
          <div style="background:#fff;padding:40px;border-radius:0 0 16px 16px;box-shadow:0 10px 30px rgba(0,0,0,0.08);">
            <p style="color:#374151;font-size:16px;margin:0 0 16px;">Halo, <strong>${member.full_name}</strong>.</p>
            <p style="color:#6b7280;font-size:15px;margin:0 0 28px;line-height:1.7;">
              Kami menerima permintaan untuk mereset password akun anggota kamu. Klik tombol di bawah ini untuk membuat password baru.
            </p>
            <div style="text-align:center;margin:0 0 28px;">
              <a href="${resetLink}"
                 style="display:inline-block;background:#10B981;color:#fff;padding:14px 36px;border-radius:30px;font-weight:700;font-size:16px;text-decoration:none;box-shadow:0 4px 14px rgba(16,185,129,0.4);">
                Reset Password Sekarang
              </a>
            </div>
            <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0 0 16px;">
              Link ini berlaku selama <strong>1 jam</strong> dan hanya bisa digunakan sekali.
            </p>
            <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />
            <p style="color:#9ca3af;font-size:12px;text-align:center;margin:0;">
              Jika kamu tidak merasa meminta reset password, abaikan email ini.
            </p>
          </div>
        </div>
      `,
    });

    return Response.json({
      message: 'Jika email terdaftar, link reset password akan dikirimkan ke email tersebut.',
    });
  } catch (err) {
    console.error('forgot-password error:', err);
    return Response.json({ message: 'Gagal mengirim email. Coba lagi nanti.' }, { status: 500 });
  }
}
