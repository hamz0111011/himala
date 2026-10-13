# Alur Sistem (Workflow) Organisasi.id

Dokumen ini menjelaskan alur kerja, arsitektur, dan interaksi pengguna dalam sistem **Organisasi.id**. Dokumen ini dirancang untuk memudahkan presentasi kepada klien terkait bagaimana platform ini beroperasi secara keseluruhan.

---

## 1. Arsitektur Sistem Umum

Sistem ini dibangun menggunakan arsitektur *Client-Server* modern (Fullstack JavaScript).

```mermaid
graph TD
    Client[("Client (Web Browser)\nReact.js + Vite")]
    API["Backend API\n(Node.js + Express)"]
    DB[("Database\n(PostgreSQL)")]
    Storage["Local Storage\n(Uploads Folder)"]

    Client <-->|HTTP/REST API| API
    API <-->|SQL Queries| DB
    API <-->|File I/O| Storage
```

---

## 2. Alur Pengguna (User Journey)

Sistem membagi pengguna ke dalam tiga kelompok utama: **Pengunjung Publik**, **Anggota Terdaftar**, dan **Administrator**.

```mermaid
flowchart TD
    Start((Mulai)) --> UserType{Tipe Pengguna?}

    %% Public Flow
    UserType -->|Pengunjung| Public[Halaman Publik]
    Public --> Home(Beranda)
    Public --> About(Tentang Kami)
    Public --> News(Berita & Artikel)
    Public --> Contact(Kontak & Lokasi)

    %% Member Flow
    UserType -->|Anggota| MemberLogin[Halaman Login Anggota]
    MemberLogin -->|Auth Sukses| MemberDashboard[Dasbor Anggota]
    MemberDashboard --> ViewProfile(Lihat Biodata & Status)
    MemberDashboard --> LogoutMember(Keluar/Logout)

    %% Admin Flow
    UserType -->|Administrator| AdminLogin[Halaman Login Admin]
    AdminLogin -->|Auth Sukses| AdminDashboard[Dasbor Admin]
    AdminDashboard --> ManageNews(Kelola Berita\nCRUD & Upload Gambar)
    AdminDashboard --> ManageMembers(Kelola Anggota\nCRUD & Upload Foto)
    AdminDashboard --> LogoutAdmin(Keluar/Logout)
```

---

## 3. Rincian Fitur Utama

### A. Sisi Publik (Public Facing)
- **Beranda (Home)**: Menampilkan *hero section*, pilar organisasi, berita terbaru, dan sekilas profil anggota aktif.
- **Tentang Kami (About)**: Menjelaskan visi, misi, dan sejarah organisasi.
- **Berita (News)**: Menampilkan daftar berita yang dipublikasikan admin. Pengunjung dapat membaca detail setiap berita.
- **Kontak (Contact)**: Berisi informasi kontak, tautan media sosial, dan integrasi peta lokasi (Google Maps).

### B. Portal Anggota (Member Portal)
- **Otentikasi Aman**: Anggota masuk menggunakan Email dan Password yang terenkripsi. Sesi disimpan dengan aman (JWT & LocalStorage).
- **Dasbor Personal**: Menampilkan foto profil, status keanggotaan (Aktif/Tidak), biodata diri (wilayah, no hp), dan informasi tambahan.
- **Popup Konfirmasi**: Mencegah *logout* tidak sengaja dengan konfirmasi UI yang modern.

### C. Portal Admin (CMS)
- **Dasbor Ringkasan**: Menampilkan statistik total berita dan total anggota terdaftar.
- **Manajemen Berita**: Admin dapat membuat, mengubah, dan menghapus berita. Termasuk fitur **Unggah Gambar Lokal** yang disimpan langsung ke server.
- **Manajemen Anggota**: Admin memiliki kendali penuh untuk mendaftarkan anggota baru, mengubah status anggota, dan mengunggah foto profil anggota.

---

## 4. Alur Autentikasi & Keamanan (Security Flow)

Sistem menggunakan otentikasi berbasis **JSON Web Token (JWT)**.

```mermaid
sequenceDiagram
    participant U as Pengguna (Browser)
    participant A as API Server
    participant D as Database

    U->>A: POST /auth/login (Email & Password)
    A->>D: Cari Pengguna & Verifikasi Hash (Bcrypt)
    D-->>A: Data Valid
    A-->>U: Kembalikan JWT Token & Data User
    
    Note over U, A: Permintaan selanjutnya
    U->>A: GET /members/me (Header: Bearer Token)
    A->>A: Validasi Token
    A-->>U: Kirim Data Terproteksi
```

> [!TIP]
> **Nilai Jual untuk Klien:**
> Sistem ini memiliki arsitektur yang sangat skalabel. Jika di masa depan klien membutuhkan aplikasi *Mobile* (Android/iOS), aplikasi tersebut dapat langsung menggunakan API Backend yang sama tanpa perlu membangun ulang *database* atau logika bisnisnya.
