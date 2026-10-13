const pool = require('../db');

// GET /api/settings
async function getSettings(req, res) {
  try {
    const result = await pool.query('SELECT key, value FROM settings');
    const settings = {};
    result.rows.forEach(row => {
      settings[row.key] = row.value;
    });
    res.json(settings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Gagal mengambil pengaturan.' });
  }
}

// PUT /api/settings
async function updateSettings(req, res) {
  const settings = req.body; // e.g. { periode_kepengurusan: "..." }
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    for (const [key, value] of Object.entries(settings)) {
      await client.query(
        'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
        [key, value]
      );
    }
    
    await client.query('COMMIT');
    res.json({ message: 'Pengaturan berhasil diperbarui.' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ message: 'Gagal memperbarui pengaturan.' });
  } finally {
    client.release();
  }
}

module.exports = { getSettings, updateSettings };
