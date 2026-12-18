import pool from '@/lib/db';
import { slugify } from '@/lib/slug';
import { saveUploadedFile } from '@/lib/upload';
import { ServiceError } from '@/services/auth.service';

export async function listEvents({ page = null, limit = 9 } = {}) {
  if (page !== null) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(50, Math.max(1, limit));
    const offset = (safePage - 1) * safeLimit;
    const [countRes, rowsRes] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM events'),
      pool.query(
        `SELECT id, title, slug, description, event_date, location, image_url, created_at
         FROM events
         ORDER BY event_date ASC
         LIMIT $1 OFFSET $2`,
        [safeLimit, offset]
      ),
    ]);
    const total = parseInt(countRes.rows[0].count, 10);
    return {
      data: rowsRes.rows,
      total,
      page: safePage,
      totalPages: Math.ceil(total / safeLimit),
    };
  }

  const result = await pool.query(
    `SELECT id, title, slug, description, event_date, location, image_url, created_at
     FROM events
     ORDER BY event_date ASC`
  );
  return result.rows;
}

export async function getEventBySlug(slug) {
  const result = await pool.query('SELECT * FROM events WHERE slug = $1', [slug]);
  if (result.rows.length === 0) {
    throw new ServiceError('Kegiatan tidak ditemukan.', 404);
  }
  return result.rows[0];
}

export async function createEvent({ title, description, event_date, location, imageFile, imageUrl }) {
  if (!title || !description || !event_date || !location) {
    throw new ServiceError('Semua kolom wajib diisi.', 400);
  }

  let finalImageUrl = imageUrl || null;
  if (imageFile && imageFile.size > 0) {
    finalImageUrl = await saveUploadedFile(imageFile, 'event');
  }

  let slug = slugify(title);
  const existing = await pool.query('SELECT id FROM events WHERE slug = $1', [slug]);
  if (existing.rows.length > 0) slug = `${slug}-${Date.now()}`;

  const result = await pool.query(
    `INSERT INTO events (title, slug, description, event_date, location, image_url)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [title, slug, description, event_date, location, finalImageUrl]
  );

  return result.rows[0];
}

export async function updateEvent(id, { title, description, event_date, location, imageFile, imageUrl }) {
  let finalImageUrl = imageUrl || null;
  if (imageFile && imageFile.size > 0) {
    finalImageUrl = await saveUploadedFile(imageFile, 'event');
  }

  const result = await pool.query(
    `UPDATE events SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      event_date = COALESCE($3, event_date),
      location = COALESCE($4, location),
      image_url = COALESCE($5, image_url)
     WHERE id = $6 RETURNING *`,
    [title, description, event_date, location, finalImageUrl, id]
  );

  if (result.rows.length === 0) {
    throw new ServiceError('Kegiatan tidak ditemukan.', 404);
  }
  return result.rows[0];
}

export async function deleteEvent(id) {
  const result = await pool.query('DELETE FROM events WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) {
    throw new ServiceError('Kegiatan tidak ditemukan.', 404);
  }
  return { message: 'Kegiatan berhasil dihapus.' };
}
