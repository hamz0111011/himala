# Organisasi.id — Website organisasi dengan dashboard admin

Proyek ini terinspirasi dari struktur website kammi.id, dengan tambahan **dashboard admin**
untuk mengelola berita dan membuat akun keanggotaan. Dibangun dengan:

- **Backend**: Node.js, Express, PostgreSQL, JWT (autentikasi admin)
- **Frontend**: React (Vite), React Router, Axios

## Struktur Proyek

```
kammi-clone/
├── backend/
│   ├── sql/schema.sql       -> skema tabel + akun admin awal
│   └── src/
│       ├── server.js        -> entry point Express
│       ├── db.js            -> koneksi PostgreSQL
│       ├── middleware/auth.js
│       ├── controllers/     -> logika bisnis (auth, news, members)
│       └── routes/          -> definisi endpoint API
└── frontend/
    └── src/
        ├── pages/           -> halaman publik (Beranda, Tentang, Berita)
        ├── pages/admin/     -> halaman dashboard admin
        ├── context/         -> AuthContext (status login admin)
        └── components/      -> Navbar, Footer, layout, ProtectedRoute
```

## Cara Menjalankan

### 1. Siapkan database PostgreSQL

```bash
createdb kammi_clone
psql -U postgres -d kammi_clone -f backend/sql/schema.sql
```

Akun admin awal otomatis dibuat:
- **Username**: `admin`
- **Password**: `admin123`

Segera ganti password ini setelah login pertama (bisa lewat query manual sementara,
karena fitur ubah password belum ada di versi ini).

### 2. Jalankan backend

```bash
cd backend
cp .env.example .env
# edit .env: sesuaikan DATABASE_URL dan JWT_SECRET
npm install
npm run dev
```

Server berjalan di `http://localhost:5000`.

### 3. Jalankan frontend

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173`. Request ke `/api` otomatis diteruskan (proxy) ke backend.

Login admin: `http://localhost:5173/admin/login`

## Fitur yang Tersedia

**Halaman publik**
- Beranda dengan berita terbaru
- Halaman Tentang (konten statis, bisa disesuaikan)
- Daftar berita dengan paginasi
- Detail berita per slug

**Dashboard admin (butuh login)**
- Ringkasan jumlah berita & anggota
- CRUD berita (tambah, edit, hapus)
- Buat akun keanggotaan baru (nama, email, no. HP, wilayah, password)
- Aktifkan/nonaktifkan status anggota, hapus akun anggota

## Yang Belum Ada (Pengembangan Lanjutan)

Bagian ini penting untuk dicatat di skripsi sebagai batasan/rekomendasi pengembangan:

- Anggota belum bisa login sendiri (hanya admin yang membuat akunnya) —
  bisa ditambahkan endpoint `/api/members/login` jika ingin member area terpisah
- Upload gambar masih berupa input URL, belum upload file langsung (bisa pakai `multer`)
- Belum ada fitur ubah password admin lewat UI
- Belum ada halaman Event, struktur Pengurus, dan Wilayah/Daerah seperti di kammi.id asli —
  bisa ditambahkan dengan pola yang sama seperti modul berita (tabel + controller + route + halaman)
- Validasi input masih dasar; untuk produksi sebaiknya ditambah library seperti `zod` atau `joi`
# himala
