-- Jalankan: psql -U postgres -d kammi_clone -f schema.sql

CREATE TABLE IF NOT EXISTS admins (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS members (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  phone VARCHAR(30),
  region VARCHAR(150),
  photo_url TEXT,
  job_title VARCHAR(150),
  additional_info TEXT,
  period_year VARCHAR(50),
  password_hash TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'aktif' CHECK (status IN ('aktif', 'nonaktif')),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS settings (
  key VARCHAR(50) PRIMARY KEY,
  value TEXT
);

CREATE TABLE IF NOT EXISTS news (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  excerpt VARCHAR(500),
  content TEXT NOT NULL,
  image_url TEXT,
  category VARCHAR(50) DEFAULT 'PP KAMMI',
  author_id INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  published_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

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

-- Akun admin awal (username: admin, password: admin123)
-- Hash di bawah dibuat dengan bcrypt, ganti passwordnya setelah login pertama kali.
INSERT INTO admins (username, password_hash, name)
VALUES ('admin', '$2a$10$BmBPjrEcsm1iN4UzCbsoN.vGBRP0/GlAZ70pBk5yLWXnkox6wWzk2', 'Administrator')
ON CONFLICT (username) DO NOTHING;
