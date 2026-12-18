# Arsitektur Aplikasi (Next.js Full-Stack)

Aplikasi ini dibangun menggunakan **Next.js App Router** di dalam direktori `next-frontend/`.

## Pemisahan Lapisan (Layering)

- `src/app/` — Halaman UI (Server & Client Components) serta API Route Handlers (`src/app/api/**`).
- `src/app/api/` — Route handler tipis: menangani autentikasi (`verifyAdmin`, `verifyMember`, `verifyNewsManager`), rate limiting, validasi input (`zod`), lalu memanggil layer `services/`.
- `src/services/` — Logika bisnis dan akses query database per domain:
  - `auth.service.js` — Login admin/member, ubah password admin, lupa & reset password member.
  - `news.service.js` — CRUD berita dan slug.
  - `members.service.js` — Registrasi, persetujuan/edit anggota, profil & foto anggota.
  - `events.service.js` — CRUD kegiatan/event.
  - `organization.service.js` — CRUD struktur organisasi.
  - `settings.service.js` — Pengaturan situs, upload gambar carousel & sejarah.
- `src/lib/` — Utilitas bersama:
  - `db.js` — Singleton PostgreSQL `Pool`.
  - `auth.js` — Verifikasi token JWT.
  - `validation.js` — Skema validasi `zod`.
  - `rate-limit.js` — Sliding-window rate limiter.
  - `upload.js` — Helper penyimpanan & penghapusan file upload.
  - `slug.js` — Generator slug URL.
- `scripts/` — Script CLI operasional, termasuk `seed-admin.mjs`.
