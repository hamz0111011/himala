export const dynamic = 'force-dynamic';
import pool from '@/lib/db';

// GET /api/members/public — anggota aktif (publik)
export async function GET() {
  try {
    const result = await pool.query(
      `SELECT id, full_name, photo_url, job_title, additional_info, region, period_year
       FROM members
       WHERE status = 'aktif'
       ORDER BY created_at ASC`
    );
    return Response.json(result.rows);
  } catch (err) {
    console.error(err);
    return Response.json({ message: 'Gagal mengambil daftar anggota.' }, { status: 500 });
  }
}
