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
      max: 5,                      // Maksimal 5 koneksi sekaligus (Supabase free plan limit)
      idleTimeoutMillis: 30000,    // Tutup koneksi idle setelah 30 detik
      connectionTimeoutMillis: 10000, // Timeout koneksi baru setelah 10 detik
    });

    pool.on('error', (err) => {
      console.error('Kesalahan tak terduga pada koneksi database:', err);
    });
  }
  return pool;
}

export default getPool();
