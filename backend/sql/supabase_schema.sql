-- ============================================================
-- Supabase Schema — Organisasi ID Website
-- Jalankan seluruh script ini di: Supabase → SQL Editor → Run
-- ============================================================

-- 1. Tabel admins
CREATE TABLE IF NOT EXISTS admins (
  id           SERIAL PRIMARY KEY,
  username     VARCHAR(50)  UNIQUE NOT NULL,
  password_hash TEXT        NOT NULL,
  name         VARCHAR(100) NOT NULL,
  created_at   TIMESTAMP    DEFAULT NOW()
);

-- 2. Tabel members
CREATE TABLE IF NOT EXISTS members (
  id              SERIAL PRIMARY KEY,
  full_name       VARCHAR(150) NOT NULL,
  email           VARCHAR(150) UNIQUE NOT NULL,
  phone           VARCHAR(30),
  region          VARCHAR(150),
  photo_url       TEXT,
  job_title       VARCHAR(150),
  additional_info TEXT,
  period_year     VARCHAR(50),
  password_hash   TEXT        NOT NULL,
  status          VARCHAR(20) DEFAULT 'aktif' CHECK (status IN ('aktif', 'nonaktif')),
  created_at      TIMESTAMP   DEFAULT NOW()
);

-- 3. Tabel settings
CREATE TABLE IF NOT EXISTS settings (
  key   VARCHAR(50) PRIMARY KEY,
  value TEXT
);

-- 4. Tabel news
CREATE TABLE IF NOT EXISTS news (
  id           SERIAL PRIMARY KEY,
  title        VARCHAR(255) NOT NULL,
  slug         VARCHAR(255) UNIQUE NOT NULL,
  excerpt      VARCHAR(500),
  content      TEXT         NOT NULL,
  image_url    TEXT,
  category     VARCHAR(50)  DEFAULT 'HUB BBPVP Medan',
  author_id    INTEGER      REFERENCES admins(id) ON DELETE SET NULL,
  published_at TIMESTAMP    DEFAULT NOW(),
  created_at   TIMESTAMP    DEFAULT NOW(),
  updated_at   TIMESTAMP    DEFAULT NOW()
);

-- 5. Tabel events
CREATE TABLE IF NOT EXISTS events (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(255) NOT NULL,
  slug        VARCHAR(255) UNIQUE NOT NULL,
  description TEXT         NOT NULL,
  event_date  TIMESTAMP    NOT NULL,
  location    VARCHAR(255) NOT NULL,
  image_url   TEXT,
  created_at  TIMESTAMP    DEFAULT NOW()
);

-- 6. Tabel password_reset_tokens
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id         SERIAL PRIMARY KEY,
  member_id  INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  token      VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Index untuk mempercepat pencarian token
CREATE INDEX IF NOT EXISTS idx_prt_token  ON password_reset_tokens(token);
CREATE INDEX IF NOT EXISTS idx_prt_member ON password_reset_tokens(member_id);

-- ============================================================
-- Akun admin awal (username: admin, password: admin123)
-- Ganti password setelah login pertama!
-- ============================================================
INSERT INTO admins (username, password_hash, name)
VALUES ('admin', '$2a$10$BmBPjrEcsm1iN4UzCbsoN.vGBRP0/GlAZ70pBk5yLWXnkox6wWzk2', 'Administrator')
ON CONFLICT (username) DO NOTHING;

-- ============================================================
-- Supabase Storage — buat bucket 'uploads' (public)
-- Jalankan di SQL Editor SETELAH membuat bucket via Dashboard
-- atau biarkan dan buat bucket via: Storage → New Bucket
--   Name: uploads
--   Public: ON
-- ============================================================
