export const dynamic = 'force-dynamic';
import pool from '@/lib/db';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

function getExt(filename) {
  const parts = filename.split('.');
  return parts.length > 1 ? `.${parts.pop()}` : '';
}

// GET /api/events/[slug]
export async function GET(request, { params }) {
  const { slug } = await params;
  try {
    const result = await pool.query('SELECT * FROM events WHERE slug = $1', [slug]);
    if (result.rows.length === 0) {
      return Response.json({ message: 'Kegiatan tidak ditemukan.' }, { status: 404 });
    }
    return Response.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal mengambil detail kegiatan.' }, { status: 500 });
  }
}

// PUT /api/events/[slug] (admin) — [slug] sini adalah id
export async function PUT(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { slug: id } = await params;

  try {
    const formData = await request.formData();
    const title = formData.get('title');
    const description = formData.get('description');
    const event_date = formData.get('event_date');
    const location = formData.get('location');
    const imageFile = formData.get('image');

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

    const result = await pool.query(
      `UPDATE events SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        event_date = COALESCE($3, event_date),
        location = COALESCE($4, location),
        image_url = COALESCE($5, image_url)
       WHERE id = $6 RETURNING *`,
      [title, description, event_date, location, image_url, id]
    );

    if (result.rows.length === 0) {
      return Response.json({ message: 'Kegiatan tidak ditemukan.' }, { status: 404 });
    }
    return Response.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal memperbarui kegiatan.' }, { status: 500 });
  }
}

// DELETE /api/events/[slug] (admin)
export async function DELETE(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { slug: id } = await params;

  try {
    const result = await pool.query('DELETE FROM events WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return Response.json({ message: 'Kegiatan tidak ditemukan.' }, { status: 404 });
    }
    return Response.json({ message: 'Kegiatan berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal menghapus kegiatan.' }, { status: 500 });
  }
}
