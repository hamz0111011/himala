/**
 * Script migrasi database: membuat index (slug, email, published_at)
 * dan tabel admin_activity_logs.
 * Jalankan dari folder next-frontend:
 *   npm run migrate:db
 */
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import pg from 'pg';

const { Pool } = pg;

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, 'utf-8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(join(process.cwd(), '.env.local'));
loadEnvFile(join(process.cwd(), '.env'));

async function migrate() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('Error: DATABASE_URL belum disetel.');
    process.exit(1);
  }

  const sqlPath = join(process.cwd(), '..', 'docs', 'migrations', '001_indexes_and_audit_logs.sql');
  const sql = readFileSync(sqlPath, 'utf-8');

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: databaseUrl.includes('supabase') ? { rejectUnauthorized: false } : false,
  });

  try {
    await pool.query(sql);
    console.log('Migrasi index database dan tabel admin_activity_logs berhasil.');
  } catch (err) {
    console.error('Gagal menjalankan migrasi:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
