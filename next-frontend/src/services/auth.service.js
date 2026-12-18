import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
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

export class ServiceError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function loginAdmin(username, password) {
  const result = await pool.query(
    'SELECT id, username, name, password_hash FROM admins WHERE username = $1',
    [username]
  );
  const admin = result.rows[0];

  if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
    throw new ServiceError('Username atau password salah.', 401);
  }

  const token = jwt.sign(
    { id: admin.id, username: admin.username, role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  return {
    token,
    admin: { id: admin.id, username: admin.username, name: admin.name },
  };
}

export async function loginMember(email, password) {
  const result = await pool.query(
    'SELECT id, full_name, email, job_title, photo_url, status, password_hash FROM members WHERE email = $1',
    [email]
  );
  const member = result.rows[0];

  if (!member) {
    throw new ServiceError('Email atau password salah.', 401);
  }

  if (member.status !== 'aktif') {
    throw new ServiceError('Akun Anda tidak aktif. Silakan hubungi admin.', 403);
  }

  if (!(await bcrypt.compare(password, member.password_hash))) {
    throw new ServiceError('Email atau password salah.', 401);
  }

  const token = jwt.sign(
    { id: member.id, email: member.email, role: 'member' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  return {
    token,
    member: {
      id: member.id,
      full_name: member.full_name,
      email: member.email,
      job_title: member.job_title,
      photo_url: member.photo_url,
    },
  };
}

export async function changeAdminPassword(adminId, currentPassword, newPassword) {
  const result = await pool.query(
    'SELECT id, password_hash FROM admins WHERE id = $1',
    [adminId]
  );
  const adminRow = result.rows[0];
  if (!adminRow) {
    throw new ServiceError('Akun admin tidak ditemukan.', 404);
  }

  const valid = await bcrypt.compare(currentPassword, adminRow.password_hash);
  if (!valid) {
    throw new ServiceError('Password saat ini salah.', 400);
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  await pool.query('UPDATE admins SET password_hash = $1 WHERE id = $2', [newHash, adminId]);

  return { message: 'Password admin berhasil diperbarui.' };
}

export async function requestPasswordReset(email) {
  const result = await pool.query(
    'SELECT id, full_name, status FROM members WHERE email = $1',
    [email]
  );
  const member = result.rows[0];

  if (!member || member.status !== 'aktif') {
    return {
      message: 'Jika email terdaftar, link reset password akan dikirimkan ke email tersebut.',
    };
  }

  await pool.query('DELETE FROM password_reset_tokens WHERE member_id = $1', [member.id]);

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await pool.query(
    'INSERT INTO password_reset_tokens (member_id, token, expires_at) VALUES ($1, $2, $3)',
    [member.id, token, expiresAt]
  );

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const resetLink = `${frontendUrl}/login/reset-password?token=${token}`;

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || '"Organisasi" <no-reply@example.com>',
    to: email,
    subject: 'Reset Password Akun Anggota',
    html: `
      <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:560px;margin:0 auto;padding:0;background:#f9fafb;">
        <div style="background:linear-gradient(135deg,#047857,#10B981);padding:40px 40px 50px;border-radius:16px 16px 0 0;text-align:center;">
          <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Reset Password</h1>
          <p style="color:#d1fae5;margin:8px 0 0;font-size:14px;">Permintaan pemulihan akun anggota</p>
        </div>
        <div style="background:#ffffff;padding:36px 40px;border-radius:0 0 16px 16px;border:1px solid #e5e7eb;border-top:none;">
          <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 16px;">
            Halo <strong>${member.full_name}</strong>,
          </p>
          <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 28px;">
            Kami menerima permintaan untuk mereset password akun anggota Anda.
            Klik tombol di bawah ini untuk membuat password baru:
          </p>
          <div style="text-align:center;margin:28px 0;">
            <a href="${resetLink}"
               style="display:inline-block;background:#047857;color:#ffffff;font-weight:700;font-size:15px;text-decoration:none;padding:14px 36px;border-radius:10px;">
              Reset Password Sekarang
            </a>
          </div>
          <p style="color:#6b7280;font-size:13px;line-height:1.6;margin:24px 0 0;">
            Link ini berlaku selama <strong>1 jam</strong>. Jika Anda tidak meminta reset password, abaikan email ini.
          </p>
          <hr style="border:none;border-top:1px solid #f3f4f6;margin:24px 0 16px;" />
          <p style="color:#9ca3af;font-size:12px;margin:0;">
            Atau salin link berikut ke browser:<br/>
            <span style="color:#047857;word-break:break-all;">${resetLink}</span>
          </p>
        </div>
      </div>
    `,
  });

  return {
    message: 'Jika email terdaftar, link reset password akan dikirimkan ke email tersebut.',
  };
}

export async function resetMemberPassword(token, password) {
  const result = await pool.query(
    `SELECT prt.member_id, prt.expires_at, m.status
     FROM password_reset_tokens prt
     JOIN members m ON m.id = prt.member_id
     WHERE prt.token = $1`,
    [token]
  );

  const row = result.rows[0];
  if (!row) {
    throw new ServiceError('Link reset tidak valid atau sudah digunakan.', 400);
  }

  if (new Date() > new Date(row.expires_at)) {
    await pool.query('DELETE FROM password_reset_tokens WHERE token = $1', [token]);
    throw new ServiceError('Link reset sudah kedaluwarsa. Minta link baru.', 400);
  }

  if (row.status !== 'aktif') {
    throw new ServiceError('Akun tidak aktif. Hubungi admin.', 403);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await pool.query('UPDATE members SET password_hash = $1 WHERE id = $2', [passwordHash, row.member_id]);
  await pool.query('DELETE FROM password_reset_tokens WHERE token = $1', [token]);

  return {
    message: 'Password berhasil diperbarui. Silakan login dengan password baru.',
  };
}
