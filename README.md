# Organisasi.id (HIMALA) — Website Organisasi Mahasiswa

Website organisasi mahasiswa berbasis **Next.js (App Router)** dan **PostgreSQL** dengan halaman publik, portal anggota, serta dashboard admin untuk pengelolaan berita, kegiatan, keanggotaan, struktur organisasi, dan pengaturan situs.

## Tech Stack

- **Framework**: Next.js 16 (App Router, React 19)
- **Database**: PostgreSQL (`pg`)
- **Autentikasi & Keamanan**: JWT (`jsonwebtoken`), `bcryptjs`, `zod` (validasi input), rate limiting pada endpoint auth, security headers di `next.config.mjs`
- **Email**: Nodemailer (reset password anggota)
- **Styling & UI**: CSS / Tailwind CSS, Framer Motion, React Icons

## Struktur Proyek

```text
organisasi-id-website/
├── assets/                          # Aset gambar sumber
├── docs/                            # Dokumentasi proyek
│   ├── architecture.md              # Penjelasan arsitektur & layering
│   └── system_workflow.md           # Alur kerja sistem
└── next-frontend/                   # Aplikasi utama Next.js (Full-Stack)
    ├── .env.example                 # Template environment variables
    ├── next.config.mjs              # Konfigurasi Next.js & security headers
    ├── scripts/
    │   └── seed-admin.mjs           # Script seed akun admin awal (dari env)
    ├── public/                      # Aset statis & folder uploads/
    └── src/
        ├── api/axios.js             # Klien HTTP frontend (/api)
        ├── app/                     # Halaman publik, admin, anggota & API Routes
        │   └── api/                 # Next.js Route Handlers (tipis)
        ├── components/              # Komponen UI reusable
        ├── context/                 # AuthContext (sesi admin & member)
        ├── lib/                     # db, auth, validation, rate-limit, upload, slug
        └── services/                # Logika bisnis per modul
```

## Cara Menjalankan (Lokal)

### 1. Masuk ke folder aplikasi & install dependensi

```bash
cd next-frontend
npm install
```

### 2. Konfigurasi Environment Variables

Salin `.env.example` menjadi `.env.local`, lalu isi nilainya:

```bash
cp .env.example .env.local
```

### 3. Buat akun admin awal

Pastikan `DATABASE_URL`, `ADMIN_SEED_USERNAME`, dan `ADMIN_SEED_PASSWORD` sudah diisi di `.env.local`, lalu jalankan:

```bash
npm run seed:admin
```

### 4. Jalankan server pengembangan

```bash
npm run dev
```

Buka `http://localhost:3000` di browser:
- **Portal Anggota**: `http://localhost:3000/login`
- **Dashboard Admin**: `http://localhost:3000/admin/login`

### Build Produksi

```bash
npm run build
npm run start
```

## Daftar Environment Variables

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | Ya | Connection string PostgreSQL / Supabase |
| `JWT_SECRET` | Ya | Secret acak (min. 32 karakter) untuk menandatangani token JWT |
| `JWT_EXPIRES_IN` | Tidak | Masa berlaku token JWT (default: `8h`) |
| `FRONTEND_URL` | Ya (Prod) | Base URL frontend untuk link reset password (default: `http://localhost:3000`) |
| `ALLOWED_ORIGINS` | Ya (Prod) | Daftar origin yang diizinkan untuk CORS API (pisahkan dengan koma) |
| `EMAIL_HOST` | Ya (Reset PW) | Host server SMTP untuk Nodemailer |
| `EMAIL_PORT` | Tidak | Port SMTP (default: `587`) |
| `EMAIL_USER` | Ya (Reset PW) | Username/email SMTP |
| `EMAIL_PASS` | Ya (Reset PW) | Password / App Password SMTP |
| `EMAIL_FROM` | Tidak | Alamat pengirim email (default: `"Organisasi" <no-reply@example.com>`) |
| `ADMIN_SEED_USERNAME` | Saat seed | Username untuk script `npm run seed:admin` |
| `ADMIN_SEED_PASSWORD` | Saat seed | Password admin awal (min. 8 karakter) untuk `npm run seed:admin` |
| `ADMIN_SEED_NAME` | Tidak | Nama tampilan admin untuk `npm run seed:admin` |
| `SUPABASE_URL` | Tidak | URL proyek Supabase untuk storage eksternal upload gambar |
| `SUPABASE_SERVICE_ROLE_KEY` | Tidak | Service role key Supabase untuk upload/hapus gambar di bucket |
| `SUPABASE_STORAGE_BUCKET` | Tidak | Nama bucket Supabase Storage (default: `uploads`) |
