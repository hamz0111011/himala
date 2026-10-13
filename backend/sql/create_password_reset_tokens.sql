-- Migration: Buat tabel password_reset_tokens untuk fitur lupa password anggota
-- Jalankan file ini sekali di PostgreSQL:
--   psql -U postgres -d kammi_clone -f sql/create_password_reset_tokens.sql

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id          SERIAL PRIMARY KEY,
  member_id   INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  token       VARCHAR(255) UNIQUE NOT NULL,
  expires_at  TIMESTAMP NOT NULL,
  created_at  TIMESTAMP DEFAULT NOW()
);

-- Index untuk mempercepat pencarian token
CREATE INDEX IF NOT EXISTS idx_prt_token ON password_reset_tokens(token);
CREATE INDEX IF NOT EXISTS idx_prt_member ON password_reset_tokens(member_id);
