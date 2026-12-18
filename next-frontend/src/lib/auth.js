import jwt from 'jsonwebtoken';

/**
 * Verifikasi token admin dari header Authorization.
 * @returns {object} payload jika valid, atau null
 */
export function verifyAdmin(request) {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;

  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;

  try {
    const payload = jwt.verify(token, secret);
    if (payload.role !== 'admin') return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Verifikasi token member dari header Authorization.
 * @returns {object} payload jika valid, atau null
 */
export function verifyMember(request) {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;

  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;

  try {
    const payload = jwt.verify(token, secret);
    if (payload.role !== 'member') return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Verifikasi bahwa request berasal dari admin ATAU member yang punya can_manage_news.
 * @param {Request} request
 * @param {import('pg').Pool} pool — koneksi DB untuk cek nama & izin
 * @returns {{ role: 'admin'|'member', id, name } | null}
 */
export async function verifyNewsManager(request, pool) {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;

  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;

  try {
    const payload = jwt.verify(token, secret);

    if (payload.role === 'admin') {
      // Query DB untuk mendapatkan nama lengkap admin
      const result = await pool.query(
        'SELECT id, name, username FROM admins WHERE id = $1',
        [payload.id]
      );
      const admin = result.rows[0];
      if (!admin) return null;
      // Gunakan name jika ada, fallback ke username
      return { role: 'admin', id: admin.id, name: admin.name || admin.username };
    }

    if (payload.role === 'member') {
      // Cek apakah member punya izin kelola berita
      const result = await pool.query(
        'SELECT id, full_name, can_manage_news FROM members WHERE id = $1',
        [payload.id]
      );
      const member = result.rows[0];
      if (!member || !member.can_manage_news) return null;
      return { role: 'member', id: member.id, name: member.full_name };
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Helper: response 401 Unauthorized
 */
export function unauthorized(message = 'Token tidak ditemukan, silakan login.') {
  return Response.json({ message }, { status: 401 });
}

/**
 * Helper: response 403 Forbidden
 */
export function forbidden(message = 'Akses ditolak.') {
  return Response.json({ message }, { status: 403 });
}
