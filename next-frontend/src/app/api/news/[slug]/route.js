export const dynamic = 'force-dynamic';
import pool from '@/lib/db';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

function getExt(filename) {
  const parts = filename.split('.');
  return parts.length > 1 ? `.${parts.pop()}` : '';
}

// GET /api/news/[slug]
export async function GET(request, { params }) {
  const { slug } = await params;
  try {
    const result = await pool.query(
      `SELECT id, title, slug, excerpt, content, image_url, category, author_name, published_at, updated_at
       FROM news WHERE slug = $1`,
      [slug]
    );
    if (result.rows.length === 0) {
      return Response.json({ message: 'Berita tidak ditemukan.' }, { status: 404 });
    }
    return Response.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal mengambil detail berita.' }, { status: 500 });
  }
}

// PUT /api/news/[slug] (admin) — [slug] sini sebenarnya id
export async function PUT(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { slug: id } = await params;

  try {
    const formData = await request.formData();
    const title = formData.get('title');
    const excerpt = formData.get('excerpt');
    const content = formData.get('content');
    const category = formData.get('category');
    const imageFile = formData.get('image');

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

    const result = await pool.query(
      `UPDATE news SET
        title = COALESCE($1, title),
        excerpt = COALESCE($2, excerpt),
        content = COALESCE($3, content),
        image_url = COALESCE($4, image_url),
        category = COALESCE($5, category),
        updated_at = NOW()
       WHERE id = $6 RETURNING *`,
      [title, excerpt, content, image_url, category, id]
    );

    if (result.rows.length === 0) {
      return Response.json({ message: 'Berita tidak ditemukan.' }, { status: 404 });
    }
    return Response.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal memperbarui berita.' }, { status: 500 });
  }
}

// DELETE /api/news/[slug] (admin)
export async function DELETE(request, { params }) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const { slug: id } = await params;

  try {
    const result = await pool.query('DELETE FROM news WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return Response.json({ message: 'Berita tidak ditemukan.' }, { status: 404 });
    }
    return Response.json({ message: 'Berita berhasil dihapus.' });
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal menghapus berita.' }, { status: 500 });
  }
}
