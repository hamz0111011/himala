// Migration via Supabase REST (bypass pg-pool DNS issue)
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function migrate() {
  const { error } = await supabase.rpc('exec_sql', {
    sql: `ALTER TABLE members ADD COLUMN IF NOT EXISTS campus VARCHAR(200);`
  });

  if (error) {
    // rpc mungkin tidak tersedia, coba cara lain lewat pool langsung
    console.log('rpc tidak tersedia, coba via pg pool...');
    const { Pool } = require('pg');
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
    try {
      await pool.query(`ALTER TABLE members ADD COLUMN IF NOT EXISTS campus VARCHAR(200);`);
      console.log('✅ Kolom "campus" berhasil ditambahkan ke tabel members.');
    } catch (pgErr) {
      console.error('❌ pg error:', pgErr.message);
    } finally {
      await pool.end();
    }
  } else {
    console.log('✅ Kolom "campus" berhasil ditambahkan via Supabase RPC.');
  }
}

migrate();
