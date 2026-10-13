const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const pool = require('../db');
require('dotenv').config();

// ─── Konfigurasi Transporter Email ────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false, // TLS (STARTTLS)
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── Login Admin ──────────────────────────────────────────────────────────────
async function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username dan password wajib diisi.' });
  }

  try {
    const result = await pool.query('SELECT * FROM admins WHERE username = $1', [username]);
    const admin = result.rows[0];

    if (!admin) {
      return res.status(401).json({ message: 'Username atau password salah.' });
    }

    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Username atau password salah.' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    res.json({
      token,
      admin: { id: admin.id, username: admin.username, name: admin.name },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
}

// ─── Login Anggota ────────────────────────────────────────────────────────────
async function memberLogin(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email dan password wajib diisi.' });
  }

  try {
    const result = await pool.query('SELECT * FROM members WHERE email = $1', [email]);
    const member = result.rows[0];

    if (!member) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }

    if (member.status !== 'aktif') {
      return res.status(403).json({ message: 'Akun Anda tidak aktif. Silakan hubungi admin.' });
    }

    const valid = await bcrypt.compare(password, member.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }

    const token = jwt.sign(
      { id: member.id, email: member.email, role: 'member' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    res.json({
      token,
      member: { id: member.id, full_name: member.full_name, email: member.email, job_title: member.job_title, photo_url: member.photo_url },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
}

// ─── Lupa Password — Kirim Email Reset ───────────────────────────────────────
async function forgotPassword(req, res) {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email wajib diisi.' });
  }

  try {
    // Cari anggota berdasarkan email
    const result = await pool.query('SELECT id, full_name, status FROM members WHERE email = $1', [email]);
    const member = result.rows[0];

    // Selalu kembalikan pesan sukses (security: jangan expose apakah email terdaftar)
    if (!member || member.status !== 'aktif') {
      return res.json({
        message: 'Jika email terdaftar, link reset password akan dikirimkan ke email tersebut.',
      });
    }

    // Hapus token lama milik member ini (jika ada)
    await pool.query('DELETE FROM password_reset_tokens WHERE member_id = $1', [member.id]);

    // Generate token acak (64 karakter hex)
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // kedaluwarsa 1 jam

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
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 0; background: #f9fafb;">
          <div style="background: linear-gradient(135deg, #047857, #10B981); padding: 40px 40px 50px; border-radius: 16px 16px 0 0; text-align: center;">
            <h1 style="color: #fff; margin: 0; font-size: 26px; font-weight: 800;">Reset Password</h1>
            <p style="color: rgba(255,255,255,0.85); margin: 10px 0 0; font-size: 15px;">Akun Anggota Organisasi BBPVP Medan</p>
          </div>
          <div style="background: #fff; padding: 40px; border-radius: 0 0 16px 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.08);">
            <p style="color: #374151; font-size: 16px; margin: 0 0 16px;">Halo, <strong>${member.full_name}</strong>.</p>
            <p style="color: #6b7280; font-size: 15px; margin: 0 0 28px; line-height: 1.7;">
              Kami menerima permintaan untuk mereset password akun anggota kamu. Klik tombol di bawah ini untuk membuat password baru.
            </p>
            <div style="text-align: center; margin: 0 0 28px;">
              <a href="${resetLink}"
                 style="display: inline-block; background: #10B981; color: #fff; padding: 14px 36px; border-radius: 30px; font-weight: 700; font-size: 16px; text-decoration: none; box-shadow: 0 4px 14px rgba(16,185,129,0.4);">
                Reset Password Sekarang
              </a>
            </div>
            <p style="color: #9ca3af; font-size: 13px; text-align: center; margin: 0 0 16px;">
              Link ini berlaku selama <strong>1 jam</strong> dan hanya bisa digunakan sekali.
            </p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
            <p style="color: #9ca3af; font-size: 12px; text-align: center; margin: 0;">
              Jika kamu tidak merasa meminta reset password, abaikan email ini. Password kamu tidak akan berubah.
            </p>
          </div>
        </div>
      `,
    });

    res.json({
      message: 'Jika email terdaftar, link reset password akan dikirimkan ke email tersebut.',
    });
  } catch (err) {
    console.error('forgotPassword error:', err);
    res.status(500).json({ message: 'Gagal mengirim email. Coba lagi nanti.' });
  }
}

// ─── Reset Password — Simpan Password Baru ───────────────────────────────────
async function resetPassword(req, res) {
  const { token, password } = req.body;

  if (!token || !password) {
    return res.status(400).json({ message: 'Token dan password baru wajib diisi.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password minimal 6 karakter.' });
  }

  try {
    // Cari token yang valid dan belum kedaluwarsa
    const result = await pool.query(
      `SELECT prt.member_id, prt.expires_at, m.email, m.status
       FROM password_reset_tokens prt
       JOIN members m ON m.id = prt.member_id
       WHERE prt.token = $1`,
      [token]
    );

    const row = result.rows[0];

    if (!row) {
      return res.status(400).json({ message: 'Link reset tidak valid atau sudah digunakan.' });
    }

    if (new Date() > new Date(row.expires_at)) {
      // Token kedaluwarsa — hapus dari DB
      await pool.query('DELETE FROM password_reset_tokens WHERE token = $1', [token]);
      return res.status(400).json({ message: 'Link reset sudah kedaluwarsa. Minta link baru.' });
    }

    if (row.status !== 'aktif') {
      return res.status(403).json({ message: 'Akun tidak aktif. Hubungi admin.' });
    }

    // Hash password baru
    const password_hash = await bcrypt.hash(password, 10);

    // Update password di tabel members
    await pool.query('UPDATE members SET password_hash = $1 WHERE id = $2', [password_hash, row.member_id]);

    // Hapus token (one-time use)
    await pool.query('DELETE FROM password_reset_tokens WHERE token = $1', [token]);

    res.json({ message: 'Password berhasil diperbarui. Silakan login dengan password baru.' });
  } catch (err) {
    console.error('resetPassword error:', err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
}

module.exports = { login, memberLogin, forgotPassword, resetPassword };
