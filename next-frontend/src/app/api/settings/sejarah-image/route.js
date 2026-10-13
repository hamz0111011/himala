export const dynamic = 'force-dynamic';
import pool from '@/lib/db';
import { verifyAdmin, forbidden } from '@/lib/auth';
import { writeFile, mkdir, unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

function getExt(filename) {
  const parts = filename.split('.');
  return parts.length > 1 ? `.${parts.pop()}` : '';
}

/**
 * POST /api/settings/sejarah-image
 * Upload gambar untuk seksi Sejarah Pergerakan di halaman Tentang Kami.
 * Body: FormData { image: File }
 */
export async function POST(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    const formData = await request.formData();
    const imageFile = formData.get('image');

    if (!imageFile || imageFile.size === 0) {
      return Response.json({ message: 'Gambar wajib disertakan.' }, { status: 400 });
    }

    // Hapus gambar lama jika ada (bukan file default /sejarah.jpg)
    const existing = await pool.query(
      "SELECT value FROM settings WHERE key = 'tentang_sejarah_image'"
    );
    if (existing.rows.length > 0) {
      const oldUrl = existing.rows[0].value;
      if (oldUrl && oldUrl.startsWith('/uploads/sejarah-')) {
        const oldPath = join(process.cwd(), 'public', oldUrl);
        if (existsSync(oldPath)) {
          await unlink(oldPath).catch(() => {});
        }
      }
    }

    // Simpan file baru ke /public/uploads/
    const bytes = await imageFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `sejarah-${Date.now()}${getExt(imageFile.name)}`;
    const uploadDir = join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, filename), buffer);

    const imageUrl = `/uploads/${filename}`;

    // Simpan ke tabel settings
    await pool.query(
      "INSERT INTO settings (key, value) VALUES ('tentang_sejarah_image', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
      [imageUrl]
    );

    return Response.json({ message: 'Gambar sejarah berhasil diunggah.', url: imageUrl });
  } catch (err) {
    console.error('[sejarah-image POST]', err);
    return Response.json({ message: 'Gagal mengunggah gambar: ' + err.message }, { status: 500 });
  }
}

/**
 * DELETE /api/settings/sejarah-image
 * Hapus gambar sejarah (kembalikan ke gambar default /sejarah.jpg).
 */
export async function DELETE(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  try {
    // Hapus file fisik jika ada
    const existing = await pool.query(
      "SELECT value FROM settings WHERE key = 'tentang_sejarah_image'"
    );
    if (existing.rows.length > 0) {
      const oldUrl = existing.rows[0].value;
      if (oldUrl && oldUrl.startsWith('/uploads/sejarah-')) {
        const oldPath = join(process.cwd(), 'public', oldUrl);
        if (existsSync(oldPath)) {
          await unlink(oldPath).catch(() => {});
        }
      }
    }

    await pool.query("DELETE FROM settings WHERE key = 'tentang_sejarah_image'");
    return Response.json({ message: 'Gambar sejarah berhasil dihapus. Akan menggunakan gambar default.' });
  } catch (err) {
    console.error('[sejarah-image DELETE]', err);
    return Response.json({ message: 'Gagal menghapus gambar: ' + err.message }, { status: 500 });
  }
}
