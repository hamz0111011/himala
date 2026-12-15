const bcrypt = require('bcryptjs');
const pool = require('../db');
const supabase = require('../supabase');

// Helper: upload file buffer ke Supabase Storage, return public URL
async function uploadToStorage(buffer, mimetype, originalname) {
  const ext = originalname.split('.').pop().toLowerCase() || 'jpg';
  const filename = `members/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from('uploads')
    .upload(filename, buffer, { contentType: mimetype, upsert: false });

  if (error) throw new Error(`Upload gagal: ${error.message}`);

  const { data } = supabase.storage.from('uploads').getPublicUrl(filename);
  return data.publicUrl;
}

// GET /api/members (admin)
async function getAll(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, phone, region, campus, status, photo_url, job_title, additional_info, period_year, created_at
       FROM members ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil daftar anggota.' });
  }
}

// GET /api/members/public (publik)
async function getPublicMembers(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, full_name, photo_url, job_title, additional_info, region, period_year 
       FROM members 
       WHERE status = 'aktif' 
       ORDER BY created_at ASC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil daftar anggota.' });
  }
}

// GET /api/members/me (member)
async function getMe(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, phone, region, campus, status, photo_url, job_title, additional_info, period_year, created_at
       FROM members WHERE id = $1`,
      [req.member.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Anggota tidak ditemukan.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil data profil.' });
  }
}

// POST /api/members/register (publik) - daftar akun baru oleh calon anggota
async function register(req, res) {
  const { full_name, email, phone, region, campus, job_title, password, confirm_password } = req.body;

  if (!full_name || !email || !password) {
    return res.status(400).json({ message: 'Nama, email, dan password wajib diisi.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password minimal 6 karakter.' });
  }
  if (confirm_password && password !== confirm_password) {
    return res.status(400).json({ message: 'Konfirmasi password tidak cocok.' });
  }

  try {
    const existing = await pool.query('SELECT id FROM members WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Email sudah terdaftar. Gunakan email lain.' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO members (full_name, email, phone, region, campus, password_hash, job_title, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'aktif')
       RETURNING id, full_name, email, phone, region, campus, status, job_title, created_at`,
      [full_name, email, phone || null, region || null, campus || null, password_hash, job_title || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('register error:', err);
    res.status(500).json({ message: 'Gagal mendaftar. Silakan coba lagi.' });
  }
}

// POST /api/members (admin) - buat akun keanggotaan baru
async function create(req, res) {
  const { full_name, email, phone, region, campus, password, job_title, additional_info, period_year } = req.body;

  if (!full_name || !email || !password) {
    return res.status(400).json({ message: 'Nama, email, dan password wajib diisi.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password minimal 6 karakter.' });
  }

  try {
    const existing = await pool.query('SELECT id FROM members WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Email sudah terdaftar sebagai anggota.' });
    }

    // Upload foto ke Supabase Storage jika ada
    let photo_url = null;
    if (req.file) {
      photo_url = await uploadToStorage(req.file.buffer, req.file.mimetype, req.file.originalname);
    }

    const password_hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO members (full_name, email, phone, region, campus, password_hash, photo_url, job_title, additional_info, period_year)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, full_name, email, phone, region, campus, status, photo_url, job_title, additional_info, period_year, created_at`,
      [full_name, email, phone || null, region || null, campus || null, password_hash, photo_url, job_title || null, additional_info || null, period_year || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal membuat akun keanggotaan.' });
  }
}

// PUT /api/members/:id (admin) - ubah status atau data anggota
async function update(req, res) {
  const { full_name, phone, region, campus, status, job_title, additional_info, period_year } = req.body;

  try {
    // Upload foto baru ke Supabase Storage jika ada
    let photo_url = null;
    if (req.file) {
      photo_url = await uploadToStorage(req.file.buffer, req.file.mimetype, req.file.originalname);
    }

    const result = await pool.query(
      `UPDATE members SET
        full_name = COALESCE($1, full_name),
        phone = COALESCE($2, phone),
        region = COALESCE($3, region),
        campus = COALESCE($4, campus),
        status = COALESCE($5, status),
        job_title = COALESCE($6, job_title),
        additional_info = COALESCE($7, additional_info),
        period_year = COALESCE($8, period_year)
        ${photo_url ? ', photo_url = $9' : ''}
       WHERE id = $${photo_url ? '10' : '9'}
       RETURNING id, full_name, email, phone, region, campus, status, photo_url, job_title, additional_info, period_year, created_at`,
      photo_url
        ? [full_name, phone, region, campus, status, job_title, additional_info, period_year, photo_url, req.params.id]
        : [full_name, phone, region, campus, status, job_title, additional_info, period_year, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Anggota tidak ditemukan.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memperbarui data anggota.' });
  }
}

// DELETE /api/members/:id (admin)
async function remove(req, res) {
  try {
    const result = await pool.query('DELETE FROM members WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Anggota tidak ditemukan.' });
    }
    res.json({ message: 'Akun anggota berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menghapus anggota.' });
  }
}

module.exports = { getAll, getPublicMembers, getMe, register, create, update, remove };
