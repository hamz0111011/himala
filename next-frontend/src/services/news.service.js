import pool from '@/lib/db';
import { slugify } from '@/lib/slug';
import { saveUploadedFile } from '@/lib/upload';
import { ServiceError } from '@/services/auth.service';

export async function listNews({ page = 1, limit = 10, category = null, search = null }) {
  const offset = (page - 1) * limit;
  const params = [];
  const conditions = [];

  if (category) {
    params.push(category);
    conditions.push(`category = $${params.length}`);
  }

  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    conditions.push(`(title ILIKE $${params.length} OR COALESCE(excerpt, '') ILIKE $${params.length} OR content ILIKE $${params.length})`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [countResult, categoriesResult] = await Promise.all([
    pool.query(`SELECT COUNT(*) FROM news ${where}`, params),
    pool.query(`SELECT DISTINCT category FROM news WHERE category IS NOT NULL AND category <> '' ORDER BY category ASC`),
  ]);
  const total = parseInt(countResult.rows[0].count, 10);
  const categories = categoriesResult.rows.map((r) => r.category);

  params.push(limit, offset);
  const result = await pool.query(
    `SELECT id, title, slug, excerpt, image_url, category, author_name, published_at
     FROM news ${where}
     ORDER BY published_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return { data: result.rows, total, page, totalPages: Math.ceil(total / limit), categories };
}

export async function getNewsBySlug(slug) {
  const result = await pool.query(
    `SELECT id, title, slug, excerpt, content, image_url, category, author_name, published_at, updated_at
     FROM news WHERE slug = $1`,
    [slug]
  );
  if (result.rows.length === 0) {
    throw new ServiceError('Berita tidak ditemukan.', 404);
  }
  return result.rows[0];
}

export async function createNews({ title, excerpt, content, category, imageFile, imageUrl, authorName }) {
  if (!title || !content) {
    throw new ServiceError('Judul dan isi berita wajib diisi.', 400);
  }

  let finalImageUrl = imageUrl || null;
  if (imageFile && imageFile.size > 0) {
    finalImageUrl = await saveUploadedFile(imageFile, 'news');
  }

  let slug = slugify(title);
  const existing = await pool.query('SELECT id FROM news WHERE slug = $1', [slug]);
  if (existing.rows.length > 0) slug = `${slug}-${Date.now()}`;

  const result = await pool.query(
    `INSERT INTO news (title, slug, excerpt, content, image_url, category, author_name)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [title, slug, excerpt || null, content, finalImageUrl, category || 'Umum', authorName]
  );

  return result.rows[0];
}

export async function updateNews(id, { title, excerpt, content, category, imageFile, imageUrl }) {
  let finalImageUrl = imageUrl || null;
  if (imageFile && imageFile.size > 0) {
    finalImageUrl = await saveUploadedFile(imageFile, 'news');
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
    [title, excerpt, content, finalImageUrl, category, id]
  );

  if (result.rows.length === 0) {
    throw new ServiceError('Berita tidak ditemukan.', 404);
  }
  return result.rows[0];
}

export async function deleteNews(id) {
  const result = await pool.query('DELETE FROM news WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) {
    throw new ServiceError('Berita tidak ditemukan.', 404);
  }
  return { message: 'Berita berhasil dihapus.' };
}
