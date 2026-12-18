import pool from '@/lib/db';

/**
 * Catat aktivitas admin ke tabel admin_activity_logs.
 * Tidak melempar error jika tabel belum dimigrasi agar alur utama tetap berjalan.
 */
export async function logAdminActivity({
  adminId,
  adminUsername,
  action,
  targetType = null,
  targetId = null,
  details = null,
}) {
  try {
    await pool.query(
      `INSERT INTO admin_activity_logs (admin_id, admin_username, action, target_type, target_id, details)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        adminId || null,
        adminUsername || null,
        action,
        targetType,
        targetId !== null && targetId !== undefined ? String(targetId) : null,
        details,
      ]
    );
  } catch (err) {
    console.warn('[audit-log] Gagal mencatat aktivitas admin:', err.message);
  }
}

/**
 * Ambil daftar log aktivitas admin dengan paginasi.
 */
export async function listAdminActivityLogs({ page = 1, limit = 20 }) {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(100, Math.max(1, limit));
  const offset = (safePage - 1) * safeLimit;

  try {
    const [countRes, rowsRes] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM admin_activity_logs'),
      pool.query(
        `SELECT id, admin_id, admin_username, action, target_type, target_id, details, created_at
         FROM admin_activity_logs
         ORDER BY created_at DESC
         LIMIT $1 OFFSET $2`,
        [safeLimit, offset]
      ),
    ]);
    const total = parseInt(countRes.rows[0].count, 10);
    return {
      data: rowsRes.rows,
      total,
      page: safePage,
      totalPages: Math.ceil(total / safeLimit),
    };
  } catch (err) {
    console.warn('[audit-log] Gagal membaca log aktivitas:', err.message);
    return { data: [], total: 0, page: safePage, totalPages: 0 };
  }
}
