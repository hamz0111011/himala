'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import api from '@/api/axios';
import MemberCard from '@/components/MemberCard';

export default function MemberDashboard() {
  const { memberLogout, member } = useAuth();
  const navigate = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [settings, setSettings] = useState({});

  // Foto state
  const fileInputRef = useRef(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [photoSuccess, setPhotoSuccess] = useState('');

  // State kelola berita
  const emptyNewsForm = { title: '', category: 'Umum', excerpt: '', content: '', image: null };
  const [newsForm, setNewsForm] = useState(emptyNewsForm);
  const [myNews, setMyNews] = useState([]);
  const [newsSubmitting, setNewsSubmitting] = useState(false);
  const [newsError, setNewsError] = useState('');
  const [newsSuccess, setNewsSuccess] = useState('');
  const [showNewsForm, setShowNewsForm] = useState(false);
  const newsImageRef = useRef(null);

  // Guard: redirect ke /login jika tidak ada sesi member
  useEffect(() => {
    if (!member) {
      navigate.push('/login');
    }
  }, [member, navigate]);

  useEffect(() => {
    if (!member) return;
    async function fetchProfile() {
      try {
        const res = await api.get('/members/me');
        setProfile(res.data);
      } catch (err) {
        console.error(err);
        const status = err?.response?.status;
        if (status === 401 || status === 403 || status === 404) {
          // Token tidak valid, expired, atau member tidak ada di database — hapus sesi
          memberLogout();
          navigate.push('/login');
          return;
        }
        setFetchError(err?.response?.data?.message || 'Gagal memuat profil. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
    api.get('/settings').then(res => setSettings(res.data)).catch(() => { });
    api.get('/news?limit=50').then(res => setMyNews(res.data.data || [])).catch(() => { });
  }, [member, memberLogout, navigate]);

  async function handleNewsSubmit(e) {
    e.preventDefault();
    setNewsError('');
    setNewsSuccess('');
    if (!newsForm.title || !newsForm.content) {
      setNewsError('Judul dan isi berita wajib diisi.');
      return;
    }
    setNewsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', newsForm.title);
      formData.append('category', newsForm.category);
      formData.append('excerpt', newsForm.excerpt);
      formData.append('content', newsForm.content);
      if (newsForm.image) formData.append('image', newsForm.image);

      await api.post('/news', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'X-Use-Member-Token': 'true',   // paksa pakai member_token, bukan admin_token
        },
      });

      setNewsForm(emptyNewsForm);
      if (newsImageRef.current) newsImageRef.current.value = '';
      setShowNewsForm(false);
      setNewsSuccess('Berita berhasil dipublikasikan!');
      setTimeout(() => setNewsSuccess(''), 5000);
      // Refresh daftar
      const res = await api.get('/news?limit=50');
      setMyNews(res.data.data || []);
    } catch (err) {
      setNewsError(err?.response?.data?.message || 'Gagal mempublikasikan berita.');
    } finally {
      setNewsSubmitting(false);
    }
  }

  // Saat pengguna pilih file
  function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    setPhotoError('');
    setPhotoSuccess('');

    // Validasi di sisi client
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setPhotoError('Format tidak didukung. Gunakan JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setPhotoError('Ukuran foto maksimal 3MB.');
      return;
    }

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  // Upload foto ke server
  async function handlePhotoUpload() {
    if (!photoFile) return;
    setPhotoUploading(true);
    setPhotoError('');
    setPhotoSuccess('');

    try {
      const formData = new FormData();
      formData.append('photo', photoFile);

      const res = await api.patch('/members/me', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Update profil dengan data terbaru dari server
      setProfile(res.data);
      setPhotoPreview(null);
      setPhotoFile(null);
      setPhotoSuccess('Foto profil berhasil diperbarui!');
      setTimeout(() => setPhotoSuccess(''), 4000);
    } catch (err) {
      setPhotoError(err?.response?.data?.message || 'Gagal mengupload foto. Coba lagi.');
    } finally {
      setPhotoUploading(false);
      // Reset input file agar bisa pilih file yang sama lagi
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function handleCancelPhoto() {
    setPhotoPreview(null);
    setPhotoFile(null);
    setPhotoError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function handleLogout() {
    setShowLogoutModal(true);
  }

  function confirmLogout() {
    memberLogout();
    navigate.push('/login');
  }

  if (loading || !member) {
    return (
      <div className="container" style={{ padding: '40px', textAlign: 'center', paddingTop: '120px' }}>
        <div style={{ fontSize: '18px', color: 'var(--text-muted, #666)' }}>Memuat profil...</div>
      </div>
    );
  }

  if (fetchError || !profile) {
    return (
      <div className="container" style={{ padding: '40px', textAlign: 'center', paddingTop: '120px' }}>
        <div style={{ fontSize: '18px', color: '#d93025', marginBottom: '20px' }}>
          {fetchError || 'Gagal memuat profil.'}
        </div>
        <button className="btn" onClick={() => { memberLogout(); navigate.push('/login'); }}>Kembali ke Login</button>
      </div>
    );
  }

  // Gambar yang ditampilkan: preview lokal dulu, fallback ke foto server
  const displayPhoto = photoPreview || profile.photo_url;

  return (
    <div className="container" style={{ padding: '100px 20px 40px', minHeight: '80vh' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}
      >
        <h2>Dasbor Anggota</h2>
        <button onClick={handleLogout} className="btn danger">Keluar</button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', display: 'flex', gap: '30px', flexWrap: 'wrap' }}
      >
        {/* ===== KOLOM KIRI: Foto & Info Singkat ===== */}
        <div style={{ flex: '1', minWidth: '250px', textAlign: 'center', borderRight: '1px solid #eee', paddingRight: '20px' }}>

          {/* Input file tersembunyi */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            style={{ display: 'none' }}
            onChange={handleFileChange}
            id="photo-upload-input"
          />

          {/* Avatar / Foto — klik untuk ganti */}
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: '12px' }}>
            <div
              onClick={() => !photoUploading && fileInputRef.current?.click()}
              style={{
                width: '150px',
                height: '150px',
                borderRadius: '50%',
                overflow: 'hidden',
                cursor: photoUploading ? 'not-allowed' : 'pointer',
                position: 'relative',
                border: '3px solid var(--primary-light)',
                boxShadow: '0 4px 15px rgba(16,185,129,0.2)',
                display: 'inline-block',
              }}
              title="Klik untuk ganti foto"
            >
              {displayPhoto ? (
                <img
                  src={displayPhoto}
                  alt={profile.full_name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              ) : (
                <div style={{
                  width: '100%', height: '100%',
                  background: 'linear-gradient(135deg, var(--primary-dark), var(--primary))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '4rem', color: '#fff', fontWeight: '700',
                }}>
                  {profile.full_name.charAt(0).toUpperCase()}
                </div>
              )}

              {/* Overlay hover "Ganti Foto" */}
              <div style={{
                position: 'absolute', inset: 0,
                background: 'rgba(0,0,0,0.45)',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                opacity: 0,
                transition: 'opacity 0.2s',
                color: '#fff',
                fontSize: '13px',
                fontWeight: '600',
                gap: '4px',
              }}
                className="photo-overlay"
                onMouseEnter={e => e.currentTarget.style.opacity = 1}
                onMouseLeave={e => e.currentTarget.style.opacity = 0}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                {profile.photo_url ? 'Ganti Foto' : 'Tambah Foto'}
              </div>
            </div>

            {/* Badge kamera di pojok */}
            {!photoPreview && (
              <button
                onClick={() => !photoUploading && fileInputRef.current?.click()}
                disabled={photoUploading}
                title={profile.photo_url ? 'Ganti foto' : 'Tambah foto'}
                style={{
                  position: 'absolute',
                  bottom: '4px',
                  right: '4px',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: 'var(--primary)',
                  border: '2px solid #fff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  transition: 'background 0.2s',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </button>
            )}
          </div>

          {/* Notifikasi error/sukses foto */}
          <AnimatePresence>
            {photoError && (
              <motion.div
                initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', marginBottom: '10px' }}
              >
                {photoError}
              </motion.div>
            )}
            {photoSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', marginBottom: '10px' }}
              >
                ✓ {photoSuccess}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tombol Simpan / Batal preview */}
          <AnimatePresence>
            {photoPreview && (
              <motion.div
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '12px' }}
              >
                <button
                  className="btn"
                  onClick={handlePhotoUpload}
                  disabled={photoUploading}
                  style={{ padding: '8px 18px', fontSize: '13px' }}
                >
                  {photoUploading ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                      Mengupload...
                    </span>
                  ) : 'Simpan Foto'}
                </button>
                <button
                  className="btn secondary"
                  onClick={handleCancelPhoto}
                  disabled={photoUploading}
                  style={{ padding: '8px 18px', fontSize: '13px' }}
                >
                  Batal
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {!photoPreview && (
            <p style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '12px' }}>
              JPG, PNG, WebP • Maks 3MB
            </p>
          )}

          <h3 style={{ margin: '6px 0 5px' }}>{profile.full_name}</h3>
          <p style={{ color: 'var(--primary)', fontWeight: 'bold', margin: '0', textTransform: 'uppercase' }}>{profile.job_title || 'Anggota'}</p>
          {profile.period_year && (
            <p style={{ color: '#666', fontSize: '0.9rem', margin: '5px 0 0' }}>Periode: {profile.period_year}</p>
          )}
          <div style={{ marginTop: '15px', display: 'inline-block', padding: '4px 12px', borderRadius: '20px', background: profile.status === 'aktif' ? '#e6f4ea' : '#fce8e6', color: profile.status === 'aktif' ? '#1e8e3e' : '#d93025', fontSize: '0.85rem', fontWeight: 'bold' }}>
            Status: {profile.status.toUpperCase()}
          </div>
        </div>

        {/* ===== KOLOM KANAN: Biodata ===== */}
        <div style={{ flex: '2', minWidth: '300px' }}>
          <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px', marginBottom: '20px' }}>Biodata Diri</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '15px', marginBottom: '20px' }}>
            <div style={{ color: '#666', fontWeight: 'bold' }}>Email</div>
            <div>{profile.email}</div>

            <div style={{ color: '#666', fontWeight: 'bold' }}>No. HP</div>
            <div>{profile.phone || '-'}</div>

            <div style={{ color: '#666', fontWeight: 'bold' }}>Wilayah</div>
            <div>{profile.region || '-'}</div>

            <div style={{ color: '#666', fontWeight: 'bold' }}>Asal Kampus</div>
            <div>{profile.campus || '-'}</div>

            <div style={{ color: '#666', fontWeight: 'bold' }}>Terdaftar Sejak</div>
            <div>{new Date(profile.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
          </div>

          <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px', margin: '30px 0 20px' }}>Informasi Tambahan</h3>
          <p style={{ whiteSpace: 'pre-wrap', color: '#444' }}>
            {profile.additional_info || 'Belum ada informasi tambahan.'}
          </p>
        </div>
      </motion.div>

      {/* ===== SEKSI KARTU TANDA ANGGOTA ===== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', marginTop: '24px' }}
      >
        <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px', marginBottom: '24px', fontSize: '20px', fontWeight: '700' }}>
          Kartu Tanda Anggota
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
          Kartu identitas digital Anda sebagai anggota resmi. Unduh dalam format PDF untuk dicetak atau disimpan.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <MemberCard
            profile={profile}
            orgName={settings.nama_organisasi || settings.org_name || 'Organisasi'}
            orgTagline={settings.tagline || settings.periode_kepengurusan || ''}
          />
        </div>
      </motion.div>

      {/* ===== SEKSI KELOLA BERITA (hanya jika diizinkan) ===== */}
      {profile.can_manage_news && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{ background: '#fff', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', marginTop: '24px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #eee', paddingBottom: '12px', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>
              📰 Kelola Berita
            </h3>
            <button
              className="btn"
              onClick={() => { setShowNewsForm(!showNewsForm); setNewsError(''); }}
              style={{ padding: '8px 18px', fontSize: '14px' }}
            >
              {showNewsForm ? '✕ Tutup Form' : '+ Tulis Berita Baru'}
            </button>
          </div>

          {/* Notifikasi sukses/error berita */}
          <AnimatePresence>
            {newsSuccess && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="alert success" style={{ marginBottom: '16px' }}>{newsSuccess}</motion.div>
            )}
            {newsError && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="alert error" style={{ marginBottom: '16px' }}>{newsError}</motion.div>
            )}
          </AnimatePresence>

          {/* Form Tambah Berita */}
          <AnimatePresence>
            {showNewsForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                style={{ overflow: 'hidden', marginBottom: '24px' }}
              >
                <form onSubmit={handleNewsSubmit} style={{ background: '#f9fafb', borderRadius: '12px', padding: '24px', border: '1px solid #e5e7eb' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: '16px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Judul Berita *</label>
                      <input
                        value={newsForm.title}
                        onChange={e => setNewsForm({ ...newsForm, title: e.target.value })}
                        required placeholder="Masukkan judul berita"
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Kategori</label>
                      <select
                        value={newsForm.category}
                        onChange={e => setNewsForm({ ...newsForm, category: e.target.value })}
                        style={{ width: '100%', padding: '12px 16px', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '15px', fontFamily: 'inherit', background: '#fff' }}
                      >
                        {['Umum', 'Kegiatan', 'Pengumuman', 'Berita Nasional', 'PP KAMMI'].map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group" style={{ marginTop: '16px' }}>
                    <label>Ringkasan (opsional)</label>
                    <input
                      value={newsForm.excerpt}
                      onChange={e => setNewsForm({ ...newsForm, excerpt: e.target.value })}
                      placeholder="Ringkasan singkat berita (tampil di daftar berita)"
                      maxLength={500}
                    />
                  </div>

                  <div className="form-group">
                    <label>Isi Berita *</label>
                    <textarea
                      value={newsForm.content}
                      onChange={e => setNewsForm({ ...newsForm, content: e.target.value })}
                      required rows={8}
                      placeholder="Tulis isi berita di sini..."
                      style={{ width: '100%', padding: '12px 16px', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '15px', fontFamily: 'inherit', resize: 'vertical' }}
                    />
                  </div>

                  <div className="form-group">
                    <label>Gambar Berita (opsional)</label>
                    <input
                      ref={newsImageRef}
                      type="file"
                      accept="image/*"
                      onChange={e => setNewsForm({ ...newsForm, image: e.target.files[0] || null })}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button type="button" className="btn secondary" onClick={() => { setShowNewsForm(false); setNewsForm(emptyNewsForm); }}>
                      Batal
                    </button>
                    <button type="submit" className="btn" disabled={newsSubmitting}>
                      {newsSubmitting ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                          Mempublikasikan...
                        </span>
                      ) : 'Publikasikan Berita'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Daftar berita */}
          {myNews.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px 0' }}>
              Belum ada berita yang dipublikasikan.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {myNews.map(item => (
                <div key={item.id} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', padding: '16px', borderRadius: '10px', background: '#f9fafb', border: '1px solid #e5e7eb' }}>
                  {item.image_url && (
                    <img src={item.image_url} alt={item.title} style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }} />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: '700', marginBottom: '4px' }}>{item.category}</div>
                    <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {new Date(item.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      {item.author_name && ` · ${item.author_name}`}
                    </div>
                  </div>
                  <a href={`/berita/${item.slug}`} target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: '600', whiteSpace: 'nowrap', paddingTop: '4px' }}>
                    Lihat →
                  </a>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* ===== MODAL LOGOUT ===== */}
      <AnimatePresence>
        {showLogoutModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)',
              zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
            }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              style={{
                background: '#fff', padding: '40px 30px', borderRadius: '24px',
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
                maxWidth: '400px', width: '100%', textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '56px', marginBottom: '16px', lineHeight: 1 }}>👋</div>
              <h3 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '12px', color: 'var(--text-main)' }}>
                Konfirmasi Keluar
              </h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '32px', fontSize: '15px', lineHeight: '1.6' }}>
                Apakah Anda yakin ingin keluar dari sesi ini? Anda harus masuk kembali untuk mengakses dasbor.
              </p>
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                <button
                  className="btn secondary"
                  onClick={() => setShowLogoutModal(false)}
                  style={{ flex: 1, padding: '12px 0' }}
                >
                  Batal
                </button>
                <button
                  className="btn danger"
                  onClick={confirmLogout}
                  style={{ flex: 1, padding: '12px 0' }}
                >
                  Ya, Keluar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyframe animasi spinner */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
