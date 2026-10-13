-- ============================================================
-- Tabel Struktur Organisasi (TERPISAH dari tabel members/akun)
-- Jalankan di: Supabase → SQL Editor → New Query → Run
-- ============================================================

CREATE TABLE IF NOT EXISTS organization_structure (
  id              SERIAL PRIMARY KEY,
  full_name       VARCHAR(150) NOT NULL,
  job_title       VARCHAR(200) NOT NULL,
  photo_url       TEXT,
  region          VARCHAR(150),
  additional_info TEXT,
  period_year     VARCHAR(50),
  display_order   INTEGER DEFAULT 0,
  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);

-- Index agar pencarian by job_title cepat
CREATE INDEX IF NOT EXISTS idx_org_job_title ON organization_structure(job_title);

-- ============================================================
-- Kolom tambahan pada tabel members
-- ============================================================

-- Tandai apakah akun dibuat langsung oleh admin (bukan registrasi mandiri)
ALTER TABLE members ADD COLUMN IF NOT EXISTS is_admin_created BOOLEAN DEFAULT false;
