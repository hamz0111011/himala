'use client';
import { useEffect, useState, useRef } from 'react';
import { FiTrash2, FiEdit, FiUpload, FiSave } from 'react-icons/fi';
import api from '@/api/axios';

const TABS = [
  { id: 'carousel', label: 'Carousel Beranda' },
  { id: 'sejarah', label: 'Sejarah Pergerakan' },
  { id: 'nilai', label: 'Nilai Organisasi' },
  { id: 'tentang', label: 'Tentang Kami' },
  { id: 'kontak', label: 'Informasi Kontak' },
  { id: 'umum', label: 'Umum' },
  { id: 'keamanan', label: 'Keamanan Akun' },
];

const DEFAULT_SETTINGS = {
  // Umum
  periode_kepengurusan: '',

  // Carousel (teks)
  carousel_1_title: 'Bangun Masa Depan Bersama Kami',
  carousel_1_subtitle: 'Wadah perjuangan mahasiswa yang berkomitmen membangun bangsa lewat intelektualitas, integritas, dan aksi nyata.',
  carousel_2_title: 'Jaga Warisan Budaya Langkat',
  carousel_2_subtitle: 'Himpunan Mahasiswa Langkat hadir melestarikan nilai-nilai budaya Melayu yang agung dan bermartabat.',
  carousel_3_title: 'Bersatu Untuk Langkat',
  carousel_3_subtitle: 'Bersama-sama kita wujudkan Langkat yang maju, sejahtera, dan berdaya saing tinggi.',
  carousel_4_title: 'Pemuda Penggerak Perubahan',
  carousel_4_subtitle: 'Generasi muda Langkat yang kritis dan berdedikasi siap membawa perubahan nyata untuk tanah kelahiran.',
  carousel_5_title: 'Kolaborasi Tanpa Batas',
  carousel_5_subtitle: 'Bersinergi dengan berbagai elemen masyarakat untuk mewujudkan Langkat yang lebih maju dan berdaya saing.',

  // Carousel (gambar) — disimpan terpisah via API upload
  carousel_1_image: '',
  carousel_2_image: '',
  carousel_3_image: '',
  carousel_4_image: '',
  carousel_5_image: '',

  // Nilai Organisasi
  nilai_section_title: 'Nilai Organisasi',
  nilai_section_subtitle: 'Tiga pilar utama yang menjadi pondasi kuat pergerakan kami',
  nilai_1_title: 'Intelektualitas',
  nilai_1_desc: 'Mengembangkan pemikiran yang kritis, inovatif, dan berlandaskan pada ilmu pengetahuan untuk solusi kebangsaan.',
  nilai_2_title: 'Kepemimpinan',
  nilai_2_desc: 'Mencetak kader pemimpin yang tangguh, visioner, dan mampu memberikan arah bagi kemajuan peradaban.',
  nilai_3_title: 'Aksi Nyata',
  nilai_3_desc: 'Tidak hanya berwacana, namun turun langsung ke masyarakat membawa perubahan yang positif dan terukur.',

  // Tentang Kami
  tentang_hero_subtitle: 'Sejarah, Visi, dan Misi yang menyatukan setiap langkah dan perjuangan kami.',
  tentang_visi: 'Mewujudkan organisasi mahasiswa yang progresif, inklusif, dan berdampak nyata dalam mencetak pemimpin bangsa yang berintegritas.',
  tentang_misi_1: 'Membangun kapasitas intelektual dan kepemimpinan setiap anggota melalui diskursus dan pelatihan berkelanjutan.',
  tentang_misi_2: 'Mendorong peran aktif mahasiswa dalam pengabdian masyarakat dan advokasi isu-isu kebangsaan.',
  tentang_misi_3: 'Menjalin kolaborasi strategis dengan berbagai elemen untuk memperluas jaringan dan dampak positif.',

  // Sejarah Pergerakan (terpisah dari Tentang Kami untuk fokus edit)
  tentang_sejarah_p1: 'Himpunan Mahasiswa Langkat merupakan wadah bagi mahasiswa asal Kabupaten Langkat untuk membangun kebersamaan, mengembangkan potensi, serta menumbuhkan kepedulian terhadap daerah.',
  tentang_sejarah_p2: 'Kami percaya bahwa mahasiswa bukan hanya generasi penerus, tetapi juga bagian dari perubahan yang dapat memberikan dampak positif bagi lingkungan dan masyarakat. Melalui kegiatan organisasi, pendidikan, sosial, budaya, dan pengembangan kepemudaan, kami berkomitmen menciptakan generasi mahasiswa Langkat yang aktif, berintegritas, dan mampu berkontribusi.',
  tentang_sejarah_p3: '',
  tentang_sejarah_tahun_berdiri: '',
  tentang_sejarah_pendiri: '',
  tentang_sejarah_image: '',

  // Kontak
  kontak_alamat: 'Gedung Pergerakan Mahasiswa Lantai 2\nJl. Merdeka No. 123, Kota Pendidikan\nIndonesia 12345',
  kontak_email: 'halo@organisasi.id',
  kontak_telepon: '+62 812 3456 7890',
  kontak_instagram: '#',
  kontak_twitter: '#',
  kontak_facebook: '#',
  kontak_maps_embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.495759714349!2d106.82283997576596!3d-6.198135893788737!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f41f71df4cb9%3A0x6b8d147bb4327774!2sBundaran%20HI!5e0!3m2!1sid!2sid!4v1700000000000!5m2!1sid!2sid',
};

/* ─── Helper komponen ─── */

function InputField({ label, hint, value, onChange, type = 'text', rows }) {
  const isTextarea = type === 'textarea';
  return (
    <div className="form-group" style={{ marginBottom: 20 }}>
      <label style={{ fontWeight: 600, marginBottom: 6, display: 'block', color: '#1f2937' }}>{label}</label>
      {isTextarea ? (
        <textarea
          value={value || ''}
          onChange={onChange}
          rows={rows || 3}
          style={{
            width: '100%', padding: '10px 12px', borderRadius: 8,
            border: '1.5px solid #e5e7eb', fontSize: 15, resize: 'vertical',
            fontFamily: 'inherit', lineHeight: 1.6, outline: 'none',
            transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = '#10B981'}
          onBlur={e => e.target.style.borderColor = '#e5e7eb'}
        />
      ) : (
        <input
          type={type}
          value={value || ''}
          onChange={onChange}
          style={{
            width: '100%', padding: '10px 12px', borderRadius: 8,
            border: '1.5px solid #e5e7eb', fontSize: 15, outline: 'none',
            transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = '#10B981'}
          onBlur={e => e.target.style.borderColor = '#e5e7eb'}
        />
      )}
      {hint && <small style={{ color: '#6b7280', marginTop: 4, display: 'block' }}>{hint}</small>}
    </div>
  );
}

function SectionHeader({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: '2px solid #f0fdf4' }}>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: '#047857', margin: 0 }}>{title}</h3>
      {subtitle && <p style={{ color: '#6b7280', margin: '4px 0 0', fontSize: 14 }}>{subtitle}</p>}
    </div>
  );
}

/* ─── Komponen Upload Gambar Carousel ─── */
function CarouselImageUploader({ slideNum, currentImageUrl, onUploaded, onDeleted }) {
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [preview, setPreview] = useState(currentImageUrl || null);
  const [uploadMsg, setUploadMsg] = useState('');
  const fileInputRef = useRef(null);

  // Sync preview saat settings dimuat dari server
  useEffect(() => {
    setPreview(currentImageUrl || null);
  }, [currentImageUrl]);

  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Preview lokal
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);
    setUploadMsg('');

    const fd = new FormData();
    fd.append('slide', String(slideNum));
    fd.append('image', file);

    try {
      const res = await fetch('/api/settings/carousel-image', {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setPreview(data.url);
      setUploadMsg('✅ Gambar berhasil diunggah!');
      if (onUploaded) onUploaded(data.url);
    } catch (err) {
      setUploadMsg('❌ ' + err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Hapus gambar slide ${slideNum}? Akan kembali ke gambar default.`)) return;
    setDeleting(true);
    setUploadMsg('');
    try {
      const res = await fetch(`/api/settings/carousel-image?slide=${slideNum}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setPreview(null);
      setUploadMsg('✅ Gambar dihapus. Slide menggunakan gambar default.');
      if (onDeleted) onDeleted();
    } catch (err) {
      setUploadMsg('❌ ' + err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div style={{
      border: '1.5px dashed #d1d5db', borderRadius: 12, padding: 20,
      background: '#fafafa', marginBottom: 8,
    }}>
      {/* Preview area */}
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div
          onClick={() => fileInputRef.current?.click()}
          style={{
            width: 160, height: 100, borderRadius: 10, overflow: 'hidden',
            border: preview ? '2px solid #10B981' : '2px dashed #d1d5db',
            background: '#f3f4f6', cursor: 'pointer', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'border-color 0.2s',
          }}
        >
          {preview ? (
            <img
              src={preview} alt={`Slide ${slideNum}`}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
            />
          ) : (
            <div style={{ textAlign: 'center', color: '#9ca3af' }}>
              <div style={{ fontSize: 28 }}>🖼️</div>
              <div style={{ fontSize: 11, fontWeight: 600, marginTop: 4 }}>Klik untuk upload</div>
              <div style={{ fontSize: 10, marginTop: 2, color: '#d1d5db' }}>Gambar default aktif</div>
            </div>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 140 }}>
          <div style={{ fontSize: 13, color: '#374151', fontWeight: 600, marginBottom: 8 }}>
            {preview ? '✅ Gambar sudah diunggah' : '⬜ Menggunakan gambar default'}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              style={{
                padding: '7px 16px', borderRadius: 8, border: 'none',
                background: uploading ? '#9ca3af' : 'linear-gradient(135deg, #047857, #10B981)',
                color: '#fff', fontSize: 12, fontWeight: 700,
                cursor: uploading ? 'not-allowed' : 'pointer',
              }}
            >
              {uploading ? '⏳ Mengunggah...' : <FiUpload />} Upload Gambar
            </button>
            {preview && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  padding: '7px 16px', borderRadius: 8, border: '1.5px solid #fca5a5',
                  background: '#fff', color: '#ef4444', fontSize: 12, fontWeight: 700,
                  cursor: deleting ? 'not-allowed' : 'pointer',
                }}
              >
                {deleting ? '⏳ Menghapus...' : <FiTrash2 />} Hapus Gambar
              </button>
            )}
          </div>
          {uploadMsg && (
            <div style={{
              marginTop: 8, fontSize: 12, fontWeight: 600,
              color: uploadMsg.startsWith('✅') ? '#065f46' : '#991b1b',
              background: uploadMsg.startsWith('✅') ? '#d1fae5' : '#fee2e2',
              padding: '6px 10px', borderRadius: 6,
            }}>
              {uploadMsg}
            </div>
          )}
          <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 6 }}>
            Format: JPG, PNG, WebP. Rasio ideal 16:9 (mis. 1920×1080px)
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file" accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </div>
  );
}

/* ─── Komponen Upload Gambar Sejarah ─── */
function SejarahImageUploader({ currentImageUrl, onUploaded, onDeleted }) {
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [preview, setPreview] = useState(currentImageUrl || null);
  const [uploadMsg, setUploadMsg] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    setPreview(currentImageUrl || null);
  }, [currentImageUrl]);

  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);
    setUploadMsg('');

    const fd = new FormData();
    fd.append('image', file);

    try {
      const res = await fetch('/api/settings/sejarah-image', {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setPreview(data.url);
      setUploadMsg('✅ Gambar berhasil diunggah!');
      if (onUploaded) onUploaded(data.url);
    } catch (err) {
      setUploadMsg('❌ ' + err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Hapus gambar sejarah? Akan kembali ke gambar default.')) return;
    setDeleting(true);
    setUploadMsg('');
    try {
      const res = await fetch('/api/settings/sejarah-image', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setPreview(null);
      setUploadMsg('✅ Gambar dihapus. Akan menggunakan gambar default.');
      if (onDeleted) onDeleted();
    } catch (err) {
      setUploadMsg('❌ ' + err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div style={{
      border: '1.5px dashed #d1d5db', borderRadius: 12, padding: 20,
      background: '#fafafa', marginBottom: 20,
    }}>
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {/* Preview */}
        <div
          onClick={() => fileInputRef.current?.click()}
          style={{
            width: 200, height: 130, borderRadius: 10, overflow: 'hidden',
            border: preview ? '2px solid #10B981' : '2px dashed #d1d5db',
            background: '#f3f4f6', cursor: 'pointer', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'border-color 0.2s',
          }}
        >
          {preview ? (
            <img
              src={preview} alt="Sejarah"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
            />
          ) : (
            <div style={{ textAlign: 'center', color: '#9ca3af' }}>
              <div style={{ fontSize: 32 }}>🏛️</div>
              <div style={{ fontSize: 11, fontWeight: 600, marginTop: 4 }}>Klik untuk upload</div>
              <div style={{ fontSize: 10, marginTop: 2, color: '#d1d5db' }}>Menggunakan /sejarah.jpg</div>
            </div>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 140 }}>
          <div style={{ fontSize: 13, color: '#374151', fontWeight: 600, marginBottom: 4 }}>
            {preview ? '✅ Gambar custom sudah diunggah' : '⬜ Menggunakan gambar default (/sejarah.jpg)'}
          </div>
          <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 12, lineHeight: 1.5 }}>
            Gambar ini tampil di sisi kanan seksi <strong>Sejarah Pergerakan</strong> pada halaman <strong>/tentang</strong>.
            Rasio ideal 3:4 atau 4:5 (portrait). Upload gambar tersimpan otomatis.
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              style={{
                padding: '7px 16px', borderRadius: 8, border: 'none',
                background: uploading ? '#9ca3af' : 'linear-gradient(135deg, #047857, #10B981)',
                color: '#fff', fontSize: 12, fontWeight: 700,
                cursor: uploading ? 'not-allowed' : 'pointer',
              }}
            >
              {uploading ? '⏳ Mengunggah...' : <FiUpload />} Upload Gambar
            </button>
            {preview && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  padding: '7px 16px', borderRadius: 8, border: '1.5px solid #fca5a5',
                  background: '#fff', color: '#ef4444', fontSize: 12, fontWeight: 700,
                  cursor: deleting ? 'not-allowed' : 'pointer',
                }}
              >
                {deleting ? '⏳ Menghapus...' : <FiTrash2 />}Hapus (Pakai Default)
              </button>
            )}
          </div>
          {uploadMsg && (
            <div style={{
              marginTop: 8, fontSize: 12, fontWeight: 600,
              color: uploadMsg.startsWith('✅') ? '#065f46' : '#991b1b',
              background: uploadMsg.startsWith('✅') ? '#d1fae5' : '#fee2e2',
              padding: '6px 10px', borderRadius: 6,
            }}>
              {uploadMsg}
            </div>
          )}
          <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 6 }}>
            Format: JPG, PNG, WebP. Rasio ideal portrait (mis. 600×800px)
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file" accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </div>
  );
}

/* ─── Halaman utama ─── */
export default function Settings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState('carousel');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMessage, setPwMessage] = useState('');
  const [pwError, setPwError] = useState('');

  useEffect(() => {
    api.get('/settings').then(res => {
      setSettings(prev => ({ ...prev, ...res.data }));
    }).catch(err => console.error(err));
  }, []);

  function set(key) {
    return (e) => setSettings(prev => ({ ...prev, [key]: e.target.value }));
  }

  function setVal(key, val) {
    setSettings(prev => ({ ...prev, [key]: val }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    try {
      // Jangan kirim field gambar carousel via PUT (sudah diupload terpisah)
      const { carousel_1_image, carousel_2_image, carousel_3_image,
        carousel_4_image, carousel_5_image, ...textSettings } = settings;
      await api.put('/settings', textSettings);
      setMessage('✅ Pengaturan berhasil disimpan!');
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPwMessage('');
    setPwError('');
    setPwSaving(true);
    try {
      const res = await api.post('/admin/change-password', pwForm);
      setPwMessage(res.data?.message || 'Password admin berhasil diperbarui.');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwError(err.response?.data?.message || 'Gagal memperbarui password.');
    } finally {
      setPwSaving(false);
    }
  }

  const SLIDE_LABELS = ['Pertama', 'Kedua', 'Ketiga', 'Keempat', 'Kelima'];

  return (
    <div>
      <div className="admin-header">
        <h2>Pengaturan Situs</h2>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '8px 16px', borderRadius: 8, border: 'none',
              cursor: 'pointer', fontWeight: 600, fontSize: 13,
              transition: 'all 0.2s',
              background: activeTab === tab.id ? 'linear-gradient(135deg, #047857, #10B981)' : '#f3f4f6',
              color: activeTab === tab.id ? '#fff' : '#374151',
              boxShadow: activeTab === tab.id ? '0 4px 12px rgba(16,185,129,0.3)' : 'none',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Alert Messages */}
      {message && (
        <div style={{ background: '#d1fae5', color: '#065f46', padding: '12px 16px', borderRadius: 8, marginBottom: 16, fontWeight: 500 }}>
          {message}
        </div>
      )}
      {error && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: 8, marginBottom: 16 }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ background: '#fff', padding: 28, borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>

          {/* ═══════════ CAROUSEL ═══════════ */}
          {activeTab === 'carousel' && (
            <div>
              <div style={{
                background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
                border: '1px solid #a7f3d0', borderRadius: 12,
                padding: '14px 18px', marginBottom: 28,
                display: 'flex', alignItems: 'flex-start', gap: 12,
              }}>
                <span style={{ fontSize: 22, flexShrink: 0 }}>💡</span>
                <div style={{ fontSize: 13, color: '#047857', lineHeight: 1.7 }}>
                  <strong>Cara penggunaan:</strong> Upload gambar untuk setiap slide terlebih dahulu,
                  lalu isi teks judul dan subjudul. Klik <strong>Simpan Pengaturan</strong> di bawah untuk menyimpan teks.
                  Upload gambar tersimpan otomatis saat diunggah.
                </div>
              </div>

              {[1, 2, 3, 4, 5].map(n => (
                <div key={n} style={{
                  marginBottom: 32, borderRadius: 14,
                  border: '1.5px solid #f3f4f6',
                  padding: '22px 22px 18px',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                }}>
                  <SectionHeader
                    title={`Slide ${n} — ${SLIDE_LABELS[n - 1]}`}
                    subtitle={`Slide ke-${n} pada carousel halaman beranda`}
                  />

                  {/* Upload Gambar */}
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ fontWeight: 600, marginBottom: 8, display: 'block', color: '#1f2937' }}>
                      Gambar Slide {n}
                    </label>
                    <CarouselImageUploader
                      slideNum={n}
                      currentImageUrl={settings[`carousel_${n}_image`]}
                      onUploaded={(url) => setVal(`carousel_${n}_image`, url)}
                      onDeleted={() => setVal(`carousel_${n}_image`, '')}
                    />
                  </div>

                  {/* Teks */}
                  <InputField
                    label={`Judul Slide ${n}`}
                    value={settings[`carousel_${n}_title`]}
                    onChange={set(`carousel_${n}_title`)}
                  />
                  <InputField
                    label={`Subjudul Slide ${n}`}
                    value={settings[`carousel_${n}_subtitle`]}
                    onChange={set(`carousel_${n}_subtitle`)}
                    type="textarea" rows={2}
                  />
                </div>
              ))}
            </div>
          )}

          {/* ═══════════ SEJARAH PERGERAKAN ═══════════ */}
          {activeTab === 'sejarah' && (
            <div>
              <SectionHeader
                title="Sejarah Pergerakan"
                subtitle="Narasi sejarah organisasi yang ditampilkan di halaman Tentang Kami"
              />

              <div style={{
                background: '#fefce8', border: '1px solid #fde68a',
                borderRadius: 10, padding: '12px 16px', marginBottom: 24,
                fontSize: 13, color: '#92400e',
              }}>
                📌 Konten ini akan muncul di bagian <strong>Sejarah Pergerakan</strong> pada halaman <strong>/tentang</strong>.
              </div>

              {/* ── Gambar Sejarah ── */}
              <div style={{ marginBottom: 24 }}>
                <label style={{ fontWeight: 600, marginBottom: 8, display: 'block', color: '#1f2937' }}>
                  Gambar Sejarah Pergerakan
                </label>
                <SejarahImageUploader
                  currentImageUrl={settings.tentang_sejarah_image}
                  onUploaded={(url) => setVal('tentang_sejarah_image', url)}
                  onDeleted={() => setVal('tentang_sejarah_image', '')}
                />
              </div>

              <InputField
                label="Tahun Berdiri"
                hint="Contoh: 2010"
                value={settings.tentang_sejarah_tahun_berdiri}
                onChange={set('tentang_sejarah_tahun_berdiri')}
              />

              <InputField
                label="Nama Pendiri / Tokoh Awal"
                hint="Opsional — nama-nama pendiri atau tokoh yang mendirikan organisasi"
                value={settings.tentang_sejarah_pendiri}
                onChange={set('tentang_sejarah_pendiri')}
              />

              <InputField
                label="Paragraf Sejarah 1"
                hint="Paragraf pembuka sejarah organisasi"
                value={settings.tentang_sejarah_p1}
                onChange={set('tentang_sejarah_p1')}
                type="textarea" rows={4}
              />

              <InputField
                label="Paragraf Sejarah 2"
                hint="Lanjutan cerita perkembangan organisasi"
                value={settings.tentang_sejarah_p2}
                onChange={set('tentang_sejarah_p2')}
                type="textarea" rows={4}
              />

              <InputField
                label="Paragraf Sejarah 3 (Opsional)"
                hint="Paragraf tambahan jika diperlukan"
                value={settings.tentang_sejarah_p3}
                onChange={set('tentang_sejarah_p3')}
                type="textarea" rows={3}
              />
            </div>
          )}

          {/* ═══════════ NILAI ORGANISASI ═══════════ */}
          {activeTab === 'nilai' && (
            <div>
              <SectionHeader title="Judul Seksi" subtitle="Teks header seksi Nilai Organisasi di beranda" />
              <InputField label="Judul Seksi" value={settings.nilai_section_title} onChange={set('nilai_section_title')} />
              <InputField label="Subjudul Seksi" value={settings.nilai_section_subtitle} onChange={set('nilai_section_subtitle')} />

              <SectionHeader title="Nilai 1" subtitle="Pilar nilai pertama" />
              <InputField label="Nama Nilai 1" value={settings.nilai_1_title} onChange={set('nilai_1_title')} />
              <InputField label="Deskripsi Nilai 1" value={settings.nilai_1_desc} onChange={set('nilai_1_desc')} type="textarea" rows={3} />

              <SectionHeader title="Nilai 2" subtitle="Pilar nilai kedua" />
              <InputField label="Nama Nilai 2" value={settings.nilai_2_title} onChange={set('nilai_2_title')} />
              <InputField label="Deskripsi Nilai 2" value={settings.nilai_2_desc} onChange={set('nilai_2_desc')} type="textarea" rows={3} />

              <SectionHeader title="Nilai 3" subtitle="Pilar nilai ketiga" />
              <InputField label="Nama Nilai 3" value={settings.nilai_3_title} onChange={set('nilai_3_title')} />
              <InputField label="Deskripsi Nilai 3" value={settings.nilai_3_desc} onChange={set('nilai_3_desc')} type="textarea" rows={3} />
            </div>
          )}

          {/* ═══════════ TENTANG KAMI ═══════════ */}
          {activeTab === 'tentang' && (
            <div>
              <SectionHeader title="Hero" subtitle="Teks di bagian atas halaman Tentang Kami" />
              <InputField label="Subjudul Hero" value={settings.tentang_hero_subtitle} onChange={set('tentang_hero_subtitle')} type="textarea" rows={2} />

              <SectionHeader title="Visi & Misi" subtitle="Visi dan poin-poin misi organisasi" />
              <InputField label="Visi" value={settings.tentang_visi} onChange={set('tentang_visi')} type="textarea" rows={3} />
              <InputField label="Misi 1" value={settings.tentang_misi_1} onChange={set('tentang_misi_1')} type="textarea" rows={2} />
              <InputField label="Misi 2" value={settings.tentang_misi_2} onChange={set('tentang_misi_2')} type="textarea" rows={2} />
              <InputField label="Misi 3" value={settings.tentang_misi_3} onChange={set('tentang_misi_3')} type="textarea" rows={2} />
            </div>
          )}

          {/* ═══════════ KONTAK ═══════════ */}
          {activeTab === 'kontak' && (
            <div>
              <SectionHeader title="Informasi Kontak" subtitle="Data kontak yang ditampilkan di halaman Kontak" />
              <InputField
                label="Alamat"
                hint="Gunakan baris baru untuk memisahkan baris alamat"
                value={settings.kontak_alamat}
                onChange={set('kontak_alamat')}
                type="textarea" rows={3}
              />
              <InputField label="Email" value={settings.kontak_email} onChange={set('kontak_email')} type="email" />
              <InputField label="Nomor Telepon / WhatsApp" value={settings.kontak_telepon} onChange={set('kontak_telepon')} />

              <SectionHeader title="Media Sosial" subtitle="Link profil media sosial" />
              <InputField label="Link Instagram" value={settings.kontak_instagram} onChange={set('kontak_instagram')} />
              <InputField label="Link Twitter / X" value={settings.kontak_twitter} onChange={set('kontak_twitter')} />
              <InputField label="Link Facebook" value={settings.kontak_facebook} onChange={set('kontak_facebook')} />

              <SectionHeader title="Google Maps" subtitle="Embed URL dari Google Maps" />
              <InputField
                label="URL Embed Google Maps"
                hint='Salin URL dari Google Maps → Bagikan → Sematkan peta → ambil URL dari atribut src="..."'
                value={settings.kontak_maps_embed}
                onChange={set('kontak_maps_embed')}
                type="textarea" rows={3}
              />
            </div>
          )}

          {/* ═══════════ UMUM ═══════════ */}
          {activeTab === 'umum' && (
            <div>
              <SectionHeader title="Pengaturan Umum" subtitle="Konfigurasi umum situs" />
              <InputField
                label="Sub-judul Profil Keanggotaan (Beranda)"
                hint="Teks ini akan muncul di halaman utama di bawah judul 'Profil Keanggotaan'. Kosongkan jika tidak ingin ditampilkan."
                value={settings.periode_kepengurusan}
                onChange={set('periode_kepengurusan')}
              />
            </div>
          )}

          {/* ═══════════ KEAMANAN AKUN ═══════════ */}
          {activeTab === 'keamanan' && (
            <div>
              <SectionHeader
                title="Ubah Password Admin"
                subtitle="Perbarui password akun admin secara berkala untuk menjaga keamanan sistem."
              />
              {pwMessage && (
                <div className="alert success" style={{ marginBottom: 16 }}>
                  {pwMessage}
                </div>
              )}
              {pwError && (
                <div className="alert error" style={{ marginBottom: 16 }}>
                  {pwError}
                </div>
              )}
              <InputField
                label="Password Saat Ini"
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
              />
              <InputField
                label="Password Baru"
                hint="Minimal 8 karakter."
                type="password"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm((prev) => ({ ...prev, newPassword: e.target.value }))}
              />
              <InputField
                label="Konfirmasi Password Baru"
                type="password"
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
              />
              <button
                type="button"
                className="btn"
                disabled={pwSaving}
                onClick={handleChangePassword}
                style={{ opacity: pwSaving ? 0.7 : 1, minWidth: 180 }}
              >
                {pwSaving ? 'Menyimpan...' : 'Ubah Password'}
              </button>
            </div>
          )}

        </div>

        {activeTab !== 'keamanan' && (
          <div style={{ marginTop: 20 }}>
            <button
              className="btn"
              type="submit"
              disabled={saving}
              style={{ opacity: saving ? 0.7 : 1, minWidth: 180 }}
            >
              {saving ? '⏳ Menyimpan...' : <FiSave />} Simpan Pengaturan
            </button>
            <small style={{ marginLeft: 12, color: '#9ca3af', fontSize: 12 }}>
              Upload gambar carousel tersimpan otomatis. Tekan simpan untuk menyimpan teks.
            </small>
          </div>
        )}
      </form>
    </div>
  );
}
