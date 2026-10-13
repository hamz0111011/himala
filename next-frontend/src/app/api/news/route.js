export const dynamic = 'force-dynamic';
import pool from '@/lib/db';
import { verifyAdmin, verifyNewsManager, forbidden } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

// GET /api/news?page=1&limit=10&category=
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page')) || 1;
  const limit = parseInt(searchParams.get('limit')) || 10;
  const offset = (page - 1) * limit;
  const category = searchParams.get('category');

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
      `SELECT id, title, slug, excerpt, image_url, category, author_name, published_at
       FROM news ${where}
       ORDER BY published_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    return Response.json({ data: result.rows, total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal mengambil daftar berita.' }, { status: 500 });
  }
}

// POST /api/news — admin ATAU member pengelola berita
export async function POST(request) {
  const author = await verifyNewsManager(request, pool);
  if (!author) return forbidden('Akses ditolak. Anda bukan admin atau pengelola berita.');

  try {
    const formData = await request.formData();
    const title = formData.get('title');
    const excerpt = formData.get('excerpt');
    const content = formData.get('content');
    const category = formData.get('category');
    const imageFile = formData.get('image');

    if (!title || !content) {
      return Response.json({ message: 'Judul dan isi berita wajib diisi.' }, { status: 400 });
    }

    let image_url = formData.get('image_url') || null;

    if (imageFile && imageFile.size > 0) {
      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const filename = `news-${Date.now()}-${Math.round(Math.random() * 1e9)}${getExt(imageFile.name)}`;
      const uploadDir = join(process.cwd(), 'public', 'uploads');
      await mkdir(uploadDir, { recursive: true });
      await writeFile(join(uploadDir, filename), buffer);
      image_url = `/uploads/${filename}`;
    }

    let slug = slugify(title);
    const existing = await pool.query('SELECT id FROM news WHERE slug = $1', [slug]);
    if (existing.rows.length > 0) slug = `${slug}-${Date.now()}`;

    const result = await pool.query(
      `INSERT INTO news (title, slug, excerpt, content, image_url, category, author_name)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [title, slug, excerpt || null, content, image_url, category || 'Umum', author.name]
    );

    return Response.json(result.rows[0], { status: 201 });
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal membuat berita.' }, { status: 500 });
  }
}

function getExt(filename) {
  const parts = filename.split('.');
  return parts.length > 1 ? `.${parts.pop()}` : '';
}
