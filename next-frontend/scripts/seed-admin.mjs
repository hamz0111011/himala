/**
 * Script seed akun admin awal.
 * Jalankan dari folder next-frontend:
 *   npm run seed:admin
 *
 * Membutuhkan variabel environment:
 *   DATABASE_URL, ADMIN_SEED_USERNAME, ADMIN_SEED_PASSWORD, (opsional) ADMIN_SEED_NAME
 */
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import bcrypt from 'bcryptjs';
import pg from 'pg';

const { Pool } = pg;

// Muat .env.local jika ada (tanpa butuh dependency dotenv)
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
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(join(process.cwd(), '.env.local'));
loadEnvFile(join(process.cwd(), '.env'));

async function seedAdmin() {
  const databaseUrl = process.env.DATABASE_URL;
  const username = process.env.ADMIN_SEED_USERNAME?.trim();
  const password = process.env.ADMIN_SEED_PASSWORD;
  const name = process.env.ADMIN_SEED_NAME?.trim() || 'Administrator';

  if (!databaseUrl) {
    console.error('Error: DATABASE_URL belum disetel di environment.');
    process.exit(1);
  }
  if (!username || !password) {
    console.error('Error: ADMIN_SEED_USERNAME dan ADMIN_SEED_PASSWORD wajib disetel di environment.');
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('Error: ADMIN_SEED_PASSWORD minimal 8 karakter.');
    process.exit(1);
  }

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: databaseUrl.includes('supabase') ? { rejectUnauthorized: false } : false,
  });

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    const existing = await pool.query('SELECT id FROM admins WHERE username = $1', [username]);
    if (existing.rows.length > 0) {
      await pool.query(
        'UPDATE admins SET password_hash = $1, name = $2 WHERE username = $3',
        [passwordHash, name, username]
      );
      console.log(`Akun admin "${username}" berhasil diperbarui.`);
    } else {
      await pool.query(
        'INSERT INTO admins (username, password_hash, name) VALUES ($1, $2, $3)',
        [username, passwordHash, name]
      );
      console.log(`Akun admin "${username}" berhasil dibuat.`);
    }
  } catch (err) {
    console.error('Gagal melakukan seed admin:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedAdmin();
