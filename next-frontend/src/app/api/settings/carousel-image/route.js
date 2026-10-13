export const dynamic = 'force-dynamic';
import pool from '@/lib/db';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

function getExt(filename) {
  const parts = filename.split('.');
  return parts.length > 1 ? `.${parts.pop()}` : '';
}

/**
 * POST /api/settings/carousel-image
 * Upload gambar untuk satu slide carousel.
 * Body: FormData { slide: "1"|"2"|...|"5", image: File }
 */
export async function POST(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const formData = await request.formData();
    const slide = formData.get('slide');   // "1" s/d "5"
    const imageFile = formData.get('image');

    if (!slide || !['1','2','3','4','5'].includes(slide)) {
      return Response.json({ message: 'Nomor slide tidak valid.' }, { status: 400 });
    }
    if (!imageFile || imageFile.size === 0) {
      return Response.json({ message: 'Gambar wajib disertakan.' }, { status: 400 });
    }

    // Simpan file ke /public/uploads/
    const bytes = await imageFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `carousel-${slide}-${Date.now()}${getExt(imageFile.name)}`;
    const uploadDir = join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, filename), buffer);

    const imageUrl = `/uploads/${filename}`;
    const settingKey = `carousel_${slide}_image`;

    // Simpan ke tabel settings
    await pool.query(
      'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
      [settingKey, imageUrl]
    );

    return Response.json({ message: 'Gambar berhasil diunggah.', url: imageUrl, key: settingKey });
  } catch (err) {
    console.error('[carousel-image POST]', err);
    return Response.json({ message: 'Gagal mengunggah gambar: ' + err.message }, { status: 500 });
  }
}

/**
 * DELETE /api/settings/carousel-image?slide=N
 * Hapus gambar slide (kembalikan ke gambar default).
 */
export async function DELETE(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const { searchParams } = new URL(request.url);
    const slide = searchParams.get('slide');

    if (!slide || !['1','2','3','4','5'].includes(slide)) {
      return Response.json({ message: 'Nomor slide tidak valid.' }, { status: 400 });
    }

    const settingKey = `carousel_${slide}_image`;
    await pool.query('DELETE FROM settings WHERE key = $1', [settingKey]);

    return Response.json({ message: `Gambar slide ${slide} berhasil dihapus.` });
  } catch (err) {
    console.error('[carousel-image DELETE]', err);
    return Response.json({ message: 'Gagal menghapus gambar: ' + err.message }, { status: 500 });
  }
}
