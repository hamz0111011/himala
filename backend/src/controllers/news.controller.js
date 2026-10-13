const pool = require('../db');
const supabase = require('../supabase');

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

// Helper: upload file buffer ke Supabase Storage, return public URL
async function uploadToStorage(buffer, mimetype, originalname) {
  const ext = originalname.split('.').pop().toLowerCase() || 'jpg';
  const filename = `news/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from('uploads')
    .upload(filename, buffer, { contentType: mimetype, upsert: false });

  if (error) throw new Error(`Upload gagal: ${error.message}`);

  const { data } = supabase.storage.from('uploads').getPublicUrl(filename);
  return data.publicUrl;
}

// GET /api/news?page=1&limit=10&category=
async function getAll(req, res) {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const category = req.query.category;

  try {
    const params = [];
    let where = '';
    if (category) {
      params.push(category);
      where = `WHERE category = $${params.length}`;
    }

    const countResult = await pool.query(`SELECT COUNT(*) FROM news ${where}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(limit, offset);
    const result = await pool.query(
      `SELECT id, title, slug, excerpt, image_url, category, published_at
       FROM news ${where}
       ORDER BY published_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.json({ data: result.rows, total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil daftar berita.' });
  }
}

// GET /api/news/:slug
async function getBySlug(req, res) {
  try {
    const result = await pool.query('SELECT * FROM news WHERE slug = $1', [req.params.slug]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Berita tidak ditemukan.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil detail berita.' });
  }
}

// POST /api/news (admin)
async function create(req, res) {
  const { title, excerpt, content, category } = req.body;
  let image_url = req.body.image_url || null;

  if (!title || !content) {
    return res.status(400).json({ message: 'Judul dan isi berita wajib diisi.' });
  }

  try {
    // Upload gambar ke Supabase Storage jika ada
    if (req.file) {
      image_url = await uploadToStorage(req.file.buffer, req.file.mimetype, req.file.originalname);
    }

    let slug = slugify(title);
    const existing = await pool.query('SELECT id FROM news WHERE slug = $1', [slug]);
    if (existing.rows.length > 0) {
      slug = `${slug}-${Date.now()}`;
    }

    const result = await pool.query(
      `INSERT INTO news (title, slug, excerpt, content, image_url, category, author_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [title, slug, excerpt || null, content, image_url, category || 'HUB BBPVP Medan', req.admin.id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal membuat berita.' });
  }
}

// PUT /api/news/:id (admin)
async function update(req, res) {
  const { title, excerpt, content, category } = req.body;
  let image_url = req.body.image_url || null;

  try {
    // Upload gambar baru ke Supabase Storage jika ada
    if (req.file) {
      image_url = await uploadToStorage(req.file.buffer, req.file.mimetype, req.file.originalname);
    }

    const result = await pool.query(
      `UPDATE news SET
        title = COALESCE($1, title),
        excerpt = COALESCE($2, excerpt),
        content = COALESCE($3, content),
        image_url = COALESCE($4, image_url),
        category = COALESCE($5, category),
        updated_at = NOW()
       WHERE id = $6 RETURNING *`,
      [title, excerpt, content, image_url, category, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Berita tidak ditemukan.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memperbarui berita.' });
  }
}

// DELETE /api/news/:id (admin)
async function remove(req, res) {
  try {
    const result = await pool.query('DELETE FROM news WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Berita tidak ditemukan.' });
    }
    res.json({ message: 'Berita berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menghapus berita.' });
  }
}

module.exports = { getAll, getBySlug, create, update, remove };
