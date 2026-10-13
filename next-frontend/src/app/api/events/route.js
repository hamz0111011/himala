export const dynamic = 'force-dynamic';
import pool from '@/lib/db';
import { verifyAdmin, forbidden } from '@/lib/auth';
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

function getExt(filename) {
  const parts = filename.split('.');
  return parts.length > 1 ? `.${parts.pop()}` : '';
}

// GET /api/events
export async function GET() {
  try {
    const result = await pool.query(
      `SELECT id, title, slug, description, event_date, location, image_url, created_at
       FROM events
       ORDER BY event_date ASC`
    );
    return Response.json(result.rows);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal mengambil daftar kegiatan.' }, { status: 500 });
  }
}

// POST /api/events (admin only)
export async function POST(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const formData = await request.formData();
    const title = formData.get('title');
    const description = formData.get('description');
    const event_date = formData.get('event_date');
    const location = formData.get('location');
    const imageFile = formData.get('image');

    if (!title || !description || !event_date || !location) {
      return Response.json({ message: 'Semua kolom wajib diisi.' }, { status: 400 });
    }

    let image_url = formData.get('image_url') || null;

    if (imageFile && imageFile.size > 0) {
      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const filename = `event-${Date.now()}-${Math.round(Math.random() * 1e9)}${getExt(imageFile.name)}`;
      const uploadDir = join(process.cwd(), 'public', 'uploads');
      await mkdir(uploadDir, { recursive: true });
      await writeFile(join(uploadDir, filename), buffer);
      image_url = `/uploads/${filename}`;
    }

    let slug = slugify(title);
    const existing = await pool.query('SELECT id FROM events WHERE slug = $1', [slug]);
    if (existing.rows.length > 0) slug = `${slug}-${Date.now()}`;

    const result = await pool.query(
      `INSERT INTO events (title, slug, description, event_date, location, image_url)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [title, slug, description, event_date, location, image_url]
    );

    return Response.json(result.rows[0], { status: 201 });
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal membuat kegiatan.' }, { status: 500 });
  }
}
