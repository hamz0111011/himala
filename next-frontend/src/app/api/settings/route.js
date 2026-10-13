export const dynamic = 'force-dynamic';
import pool from '@/lib/db';
import { verifyAdmin, forbidden } from '@/lib/auth';

// GET /api/settings (publik)
export async function GET() {
  try {
    const result = await pool.query('SELECT key, value FROM settings');
    const settings = {};
    result.rows.forEach(row => {
      settings[row.key] = row.value;
    });
    return Response.json(settings);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal mengambil pengaturan.' }, { status: 500 });
  }
}

// PUT /api/settings (admin only)
export async function PUT(request) {
  const admin = verifyAdmin(request);
  if (!admin) return forbidden('Akses ditolak, hanya untuk admin.');

  const client = await pool.connect();
  try {
    const settings = await request.json();
    await client.query('BEGIN');

    for (const [key, value] of Object.entries(settings)) {
      await client.query(
        'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
        [key, value]
      );
    }

    await client.query('COMMIT');
    return Response.json({ message: 'Pengaturan berhasil diperbarui.' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    return Response.json({ message: 'Gagal memperbarui pengaturan.' }, { status: 500 });
  } finally {
    client.release();
  }
}
