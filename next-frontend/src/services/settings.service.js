import pool from '@/lib/db';
import { saveUploadedFile, deleteUploadedFile } from '@/lib/upload';
import { ServiceError } from '@/services/auth.service';

export async function getAllSettings() {
  const result = await pool.query('SELECT key, value FROM settings');
  const settings = {};
  result.rows.forEach((row) => {
    settings[row.key] = row.value;
  });
  return settings;
}

export async function updateSettings(settings) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const [key, value] of Object.entries(settings)) {
      await client.query(
        'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
        [key, value]
      );
    }
    await client.query('COMMIT');
    return { message: 'Pengaturan berhasil diperbarui.' };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function uploadCarouselImage(slide, imageFile) {
  if (!slide || !['1', '2', '3', '4', '5'].includes(slide)) {
    throw new ServiceError('Nomor slide tidak valid.', 400);
  }
  if (!imageFile || imageFile.size === 0) {
    throw new ServiceError('Gambar wajib disertakan.', 400);
  }

  const imageUrl = await saveUploadedFile(imageFile, `carousel-${slide}`);
  const settingKey = `carousel_${slide}_image`;

  await pool.query(
    'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
    [settingKey, imageUrl]
  );

  return { message: 'Gambar berhasil diunggah.', url: imageUrl, key: settingKey };
}

export async function deleteCarouselImage(slide) {
  if (!slide || !['1', '2', '3', '4', '5'].includes(slide)) {
    throw new ServiceError('Nomor slide tidak valid.', 400);
  }
  const settingKey = `carousel_${slide}_image`;
  await pool.query('DELETE FROM settings WHERE key = $1', [settingKey]);
  return { message: `Gambar slide ${slide} berhasil dihapus.` };
}

export async function uploadSejarahImage(imageFile) {
  if (!imageFile || imageFile.size === 0) {
    throw new ServiceError('Gambar wajib disertakan.', 400);
  }

  const existing = await pool.query("SELECT value FROM settings WHERE key = 'tentang_sejarah_image'");
  if (existing.rows.length > 0) {
    await deleteUploadedFile(existing.rows[0].value, '/uploads/sejarah-');
  }

  const imageUrl = await saveUploadedFile(imageFile, 'sejarah');

  await pool.query(
    "INSERT INTO settings (key, value) VALUES ('tentang_sejarah_image', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
    [imageUrl]
  );

  return { message: 'Gambar sejarah berhasil diunggah.', url: imageUrl };
}

export async function deleteSejarahImage() {
  const existing = await pool.query("SELECT value FROM settings WHERE key = 'tentang_sejarah_image'");
  if (existing.rows.length > 0) {
    await deleteUploadedFile(existing.rows[0].value, '/uploads/sejarah-');
  }
  await pool.query("DELETE FROM settings WHERE key = 'tentang_sejarah_image'");
  return { message: 'Gambar sejarah berhasil dihapus. Akan menggunakan gambar default.' };
}
