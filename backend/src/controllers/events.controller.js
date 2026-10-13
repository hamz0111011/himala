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
  const filename = `events/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from('uploads')
    .upload(filename, buffer, { contentType: mimetype, upsert: false });

  if (error) throw new Error(`Upload gagal: ${error.message}`);

  const { data } = supabase.storage.from('uploads').getPublicUrl(filename);
  return data.publicUrl;
}

// GET /api/events
async function getAll(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, title, slug, description, event_date, location, image_url, created_at
       FROM events
       ORDER BY event_date ASC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil daftar kegiatan.' });
  }
}

// GET /api/events/:slug
async function getBySlug(req, res) {
  try {
    const result = await pool.query('SELECT * FROM events WHERE slug = $1', [req.params.slug]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Kegiatan tidak ditemukan.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil detail kegiatan.' });
  }
}

// POST /api/events (admin)
async function create(req, res) {
  const { title, description, event_date, location } = req.body;
  let image_url = req.body.image_url || null;

  if (!title || !description || !event_date || !location) {
    return res.status(400).json({ message: 'Semua kolom wajib diisi.' });
  }

  try {
    // Upload gambar ke Supabase Storage jika ada
    if (req.file) {
      image_url = await uploadToStorage(req.file.buffer, req.file.mimetype, req.file.originalname);
    }

    let slug = slugify(title);
    const existing = await pool.query('SELECT id FROM events WHERE slug = $1', [slug]);
    if (existing.rows.length > 0) {
      slug = `${slug}-${Date.now()}`;
    }

    const result = await pool.query(
      `INSERT INTO events (title, slug, description, event_date, location, image_url)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [title, slug, description, event_date, location, image_url]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal membuat kegiatan.' });
  }
}

// PUT /api/events/:id (admin)
async function update(req, res) {
  const { title, description, event_date, location } = req.body;
  let image_url = req.body.image_url || null;

  try {
    // Upload gambar baru ke Supabase Storage jika ada
    if (req.file) {
      image_url = await uploadToStorage(req.file.buffer, req.file.mimetype, req.file.originalname);
    }

    const result = await pool.query(
      `UPDATE events SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        event_date = COALESCE($3, event_date),
        location = COALESCE($4, location),
        image_url = COALESCE($5, image_url)
       WHERE id = $6 RETURNING *`,
      [title, description, event_date, location, image_url, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Kegiatan tidak ditemukan.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal memperbarui kegiatan.' });
  }
}

// DELETE /api/events/:id (admin)
async function remove(req, res) {
  try {
    const result = await pool.query('DELETE FROM events WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Kegiatan tidak ditemukan.' });
    }
    res.json({ message: 'Kegiatan berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal menghapus kegiatan.' });
  }
}

module.exports = { getAll, getBySlug, create, update, remove };
