import { Pool } from 'pg';

// Singleton pool — reuse koneksi di semua request
let pool;

function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL?.includes('supabase')
        ? { rejectUnauthorized: false }
        : false,
      max: 3,                          // Supabase free plan: maks 3 koneksi bersamaan
      min: 0,                          // Tidak perlu koneksi idle permanen
      idleTimeoutMillis: 10000,        // Tutup koneksi idle setelah 10 detik
      connectionTimeoutMillis: 15000,  // Timeout koneksi baru setelah 15 detik
      keepAlive: true,                 // Jaga koneksi tetap aktif
      keepAliveInitialDelayMillis: 10000,
    });

    pool.on('error', (err) => {
      console.error('Kesalahan tak terduga pada koneksi database:', err);
      pool = null; // Reset pool agar koneksi berikutnya dibuat ulang
    });
  }
  return pool;
}

// Wrapper query dengan retry otomatis jika koneksi terputus
async function queryWithRetry(text, params) {
  let attempts = 0;
  while (attempts < 3) {
    try {
      return await getPool().query(text, params);
    } catch (err) {
      attempts++;
      const isConnectionError =
        err.message?.includes('Connection terminated') ||
        err.message?.includes('timeout') ||
        err.message?.includes('ECONNRESET') ||
        err.message?.includes('ENOTFOUND');

      if (isConnectionError && attempts < 3) {
        console.warn(`[DB] Koneksi error, retry ke-${attempts}:`, err.message);
        pool = null; // reset pool
        await new Promise(r => setTimeout(r, 1000 * attempts)); // tunggu 1s, 2s
        continue;
      }
      throw err;
    }
  }
}

// Export objek dengan method query (kompatibel dengan semua route yang pakai pool.query)
const db = { query: queryWithRetry };

export default db;
