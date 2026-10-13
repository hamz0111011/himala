const pool = require('./src/db');
async function alterDB() {
  try {
    await pool.query(`ALTER TABLE members ADD COLUMN IF NOT EXISTS photo_url TEXT;`);
    await pool.query(`ALTER TABLE members ADD COLUMN IF NOT EXISTS job_title VARCHAR(150);`);
    await pool.query(`ALTER TABLE members ADD COLUMN IF NOT EXISTS additional_info TEXT;`);
    await pool.query(`ALTER TABLE members ADD COLUMN IF NOT EXISTS period_year VARCHAR(50);`);
    await pool.query(`CREATE TABLE IF NOT EXISTS settings (key VARCHAR(50) PRIMARY KEY, value TEXT);`);
    await pool.query(`INSERT INTO settings (key, value) VALUES ('periode_kepengurusan', 'Periode 2024-2025') ON CONFLICT (key) DO NOTHING;`);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT NOT NULL,
        event_date TIMESTAMP NOT NULL,
        location VARCHAR(255) NOT NULL,
        image_url TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('Database altered successfully');
  } catch (err) {
    console.error('Error altering database:', err);
  } finally {
    pool.end();
  }
}
alterDB();
