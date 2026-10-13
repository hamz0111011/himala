'use client';
import { useEffect, useState } from 'react';
import { FiTrash2, FiEdit, FiUpload, FiSave } from 'react-icons/fi';
import { FaMapMarkerAlt, FaSistrix } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/api/axios';

// ─── Daftar jabatan struktur organisasi ───
// `tab`   : nama tab yang ditampilkan di sidebar/tombol
// `group` : sub-kelompok untuk warna & header di dalam tab
const JABATAN_LIST = [
  // ── Dewan Pembina ──
  // matchKeys publik: 'ketua dewan pembina'|'ketua pembina'
  { tab: 'Dewan Pembina', group: 'Dewan Pembina', jabatan: 'Ketua Dewan Pembina' },
  // matchKeys publik: 'wakil ketua dewan pembina'|'wakil pembina'
  { tab: 'Dewan Pembina', group: 'Dewan Pembina', jabatan: 'Wakil Ketua Dewan Pembina' },
  // matchKeys publik: 'sekretaris dewan pembina'
  { tab: 'Dewan Pembina', group: 'Dewan Pembina', jabatan: 'Sekretaris Dewan Pembina' },
  // matchKeys publik: 'anggota dewan pembina'|'pembina'
  { tab: 'Dewan Pembina', group: 'Dewan Pembina', jabatan: 'Anggota Dewan Pembina' },
  // matchKeys publik: 'anggota pembina 2'
  { tab: 'Dewan Pembina', group: 'Dewan Pembina', jabatan: 'Anggota Pembina 2' },
  // matchKeys publik: 'anggota pembina 3'
  { tab: 'Dewan Pembina', group: 'Dewan Pembina', jabatan: 'Anggota Pembina 3' },

  // ── Dewan Penasehat ──
  // matchKeys publik: 'ketua dewan penasehat'|'ketua penasehat'
  { tab: 'Dewan Penasehat', group: 'Dewan Penasehat', jabatan: 'Ketua Dewan Penasehat' },
  // matchKeys publik: 'wakil ketua dewan penasehat'|'wakil penasehat'
  { tab: 'Dewan Penasehat', group: 'Dewan Penasehat', jabatan: 'Wakil Ketua Dewan Penasehat' },
  // matchKeys publik: 'sekretaris dewan penasehat'
  { tab: 'Dewan Penasehat', group: 'Dewan Penasehat', jabatan: 'Sekretaris Dewan Penasehat' },
  // matchKeys publik: 'anggota dewan penasehat'|'penasehat'
  { tab: 'Dewan Penasehat', group: 'Dewan Penasehat', jabatan: 'Anggota Dewan Penasehat' },
  // matchKeys publik: 'anggota penasehat 2'
  { tab: 'Dewan Penasehat', group: 'Dewan Penasehat', jabatan: 'Anggota Penasehat 2' },
  // matchKeys publik: 'anggota penasehat 3'
  { tab: 'Dewan Penasehat', group: 'Dewan Penasehat', jabatan: 'Anggota Penasehat 3' },

  // ── Dewan Pertimbangan ──
  // matchKeys publik: 'ketua dewan pertimbangan'|'ketua pertimbangan'
  { tab: 'Dewan Pertimbangan', group: 'Dewan Pertimbangan', jabatan: 'Ketua Dewan Pertimbangan' },
  // matchKeys publik: 'wakil ketua dewan pertimbangan'|'wakil pertimbangan'
  { tab: 'Dewan Pertimbangan', group: 'Dewan Pertimbangan', jabatan: 'Wakil Ketua Dewan Pertimbangan' },
  // matchKeys publik: 'sekretaris dewan pertimbangan'
  { tab: 'Dewan Pertimbangan', group: 'Dewan Pertimbangan', jabatan: 'Sekretaris Dewan Pertimbangan' },
  // matchKeys publik: 'anggota dewan pertimbangan'|'pertimbangan'
  { tab: 'Dewan Pertimbangan', group: 'Dewan Pertimbangan', jabatan: 'Anggota Dewan Pertimbangan' },
  // matchKeys publik: 'anggota pertimbangan 2'
  { tab: 'Dewan Pertimbangan', group: 'Dewan Pertimbangan', jabatan: 'Anggota Pertimbangan 2' },
  // matchKeys publik: 'anggota pertimbangan 3'
  { tab: 'Dewan Pertimbangan', group: 'Dewan Pertimbangan', jabatan: 'Anggota Pertimbangan 3' },

  // ── Dewan Pengurus — Pimpinan Inti ──
  { tab: 'Dewan Pengurus', group: 'Pimpinan Inti', jabatan: 'Ketua Umum' },
  { tab: 'Dewan Pengurus', group: 'Pimpinan Inti', jabatan: 'Sekretaris Jendral' },
  { tab: 'Dewan Pengurus', group: 'Pimpinan Inti', jabatan: 'Bendahara Umum' },
  { tab: 'Dewan Pengurus', group: 'Pimpinan Inti', jabatan: 'Ketua Harian' },

  // ── Dewan Pengurus — Wakil Ketua ──
  ...['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map(n => ({
    tab: 'Dewan Pengurus', group: 'Wakil Ketua', jabatan: `Wakil Ketua ${n}`,
  })),

  // ── Dewan Pengurus — Sekretariat & Bendahara ──
  { tab: 'Dewan Pengurus', group: 'Sekretariat & Bendahara', jabatan: 'Wakil Sekretaris I' },
  { tab: 'Dewan Pengurus', group: 'Sekretariat & Bendahara', jabatan: 'Wakil Sekretaris II' },
  { tab: 'Dewan Pengurus', group: 'Sekretariat & Bendahara', jabatan: 'Wakil Bendahara' },

  // ── Dewan Pengurus — Departemen ──
  ...[
    'Pendidikan', 'Olahraga dan Kesenian', 'Ketenagakerjaan', 'Kesehatan',
    'Lingkungan Hidup', 'Sumber Daya Manusia', 'Koperasi, UMKM dan Ekonomi Kreatif',
    'Pariwisata dan Kebudayaan', 'Agama', 'Sosial dan Pengabdian Masyarakat',
    'Kaderisasi dan Organisasi', 'Pengembangan Komisariat dan Cabang',
    'Pertanian dan Ketahanan Pangan', 'Kelautan dan Perikanan',
    'Kebijakan Publik dan Politik', 'Hukum dan Pendampingan Masyarakat',
    'Media Informasi dan Komunikasi', 'Digitalisasi',
    'Pemberdayaan Perempuan', 'Perlindungan Perempuan dan Anak',
  ].map(dep => ({
    tab: 'Dewan Pengurus', group: 'Departemen', jabatan: `Ketua Departemen ${dep}`,
  })),
];

// Tab-tab utama yang tampil sebagai tombol
const TABS = ['Dewan Pembina', 'Dewan Penasehat', 'Dewan Pertimbangan', 'Dewan Pengurus'];

// Warna per sub-grup (dipakai di kartu & header sub-grup)
const GROUP_COLORS = {
  'Dewan Pembina': { bg: '#FDF2F8', color: '#14532D', accent: '#16A34A' },
  'Dewan Penasehat': { bg: '#F0FDF4', color: '#14532D', accent: '#16A34A' },
  'Dewan Pertimbangan': { bg: '#FFF7ED', color: '#14532D', accent: '#16A34A' },
  'Pimpinan Inti': { bg: '#FEF3C7', color: '#14532D', accent: '#16A34A' },
  'Wakil Ketua': { bg: '#DBEAFE', color: '#14532D', accent: '#16A34A' },
  'Sekretariat & Bendahara': { bg: '#E0E7FF', color: '#14532D', accent: '#16A34A' },
  'Departemen': { bg: '#D1FAE5', color: '#065F46', accent: '#10B981' },
};

// Warna tombol tab utama
const TAB_COLORS = {
  'Dewan Pembina': { accent: '#16A34A' },
  'Dewan Penasehat': { accent: '#16A34A' },
  'Dewan Pertimbangan': { accent: '#16A34A' },
  'Dewan Pengurus': { accent: '#16A34A' },
};

// Sub-grup yang termasuk dalam tab Dewan Pengurus (urutan tampil)
const PENGURUS_SUBGROUPS = ['Pimpinan Inti', 'Wakil Ketua', 'Sekretariat & Bendahara', 'Departemen'];

function findByJobTitle(data, jobTitle) {
  if (!data?.length) return null;
  return data.find(
    d => (d.job_title || '').toLowerCase().trim() === jobTitle.toLowerCase().trim()
  ) || null;
}

export default function StrukturOrganisasiAdmin() {
  const [orgData, setOrgData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ full_name: '', job_title: '', region: '', additional_info: '', period_year: '' });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('Dewan Pengurus');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  function loadData() {
    setLoading(true);
    api.get('/organization')
      .then(res => setOrgData(Array.isArray(res.data) ? res.data : []))
      .catch(() => setOrgData([]))
      .finally(() => setLoading(false));
  }

  useEffect(loadData, []);

  // Hitung terisi per TAB
  const filledCount = {};
  const totalCount = {};
  for (const t of TABS) {
    const items = JABATAN_LIST.filter(j => j.tab === t);
    totalCount[t] = items.length;
    filledCount[t] = items.filter(j => findByJobTitle(orgData, j.jabatan)).length;
  }
  const totalFilled = Object.values(filledCount).reduce((a, b) => a + b, 0);
  const totalAll = Object.values(totalCount).reduce((a, b) => a + b, 0);

  // Filter jabatan berdasarkan tab aktif & search
  const filteredJabatan = JABATAN_LIST.filter(j => {
    if (j.tab !== activeTab) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const person = findByJobTitle(orgData, j.jabatan);
    return j.jabatan.toLowerCase().includes(q) || (person?.full_name || '').toLowerCase().includes(q);
  });

  // Buka modal tambah
  function openAdd(jabatan) {
    setEditMode(false);
    setEditId(null);
    setForm({ full_name: '', job_title: jabatan, region: '', additional_info: '', period_year: '' });
    setPhotoFile(null);
    setPhotoPreview(null);
    setError('');
    setSuccess('');
    setShowModal(true);
  }

  // Buka modal edit
  function openEdit(person) {
    setEditMode(true);
    setEditId(person.id);
    setForm({
      full_name: person.full_name || '',
      job_title: person.job_title || '',
      region: person.region || '',
      additional_info: person.additional_info || '',
      period_year: person.period_year || '',
    });
    setPhotoFile(null);
    setPhotoPreview(person.photo_url || null);
    setError('');
    setSuccess('');
    setShowModal(true);
  }

  // Submit form
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    const fd = new FormData();
    fd.append('full_name', form.full_name);
    fd.append('job_title', form.job_title);
    if (form.region) fd.append('region', form.region);
    if (form.additional_info) fd.append('additional_info', form.additional_info);
    if (form.period_year) fd.append('period_year', form.period_year);
    if (photoFile) fd.append('photo', photoFile);

    try {
      if (editMode && editId) {
        await api.put(`/organization/${editId}`, fd);
        setSuccess('Data berhasil diperbarui!');
      } else {
        await api.post('/organization', fd);
        setSuccess('Berhasil ditambahkan!');
      }
      loadData();
      setTimeout(() => setShowModal(false), 800);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan data.');
    } finally {
      setSaving(false);
    }
  }

  // Hapus
  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await api.delete(`/organization/${deleteTarget.id}`);
      loadData();
    } catch { }
    setDeleteTarget(null);
  }

  function handlePhotoChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  return (
    <div>
      {/* ═══ Header ═══ */}
      <div className="admin-header">
        <h2>Struktur Organisasi</h2>
        <div style={{
          background: 'linear-gradient(135deg, #D1FAE5, #A7F3D0)',
          color: '#065F46', borderRadius: '12px',
          padding: '10px 18px', fontSize: '14px', fontWeight: '700',
        }}>
          ✅ {totalFilled} / {totalAll} jabatan terisi
        </div>
      </div>

      {/* ═══ Info banner ═══ */}
      <div style={{
        background: 'linear-gradient(135deg, #F0FDF4, #ECFDF5)',
        border: '1px solid #A7F3D0',
        borderRadius: '14px',
        padding: '18px 22px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '14px',
      }}>
        <span style={{ fontSize: '24px', flexShrink: 0 }}>📋</span>
        <div>
          <div style={{ fontWeight: '700', fontSize: '15px', color: '#065F46', marginBottom: '4px' }}>
            Kelola Data Struktur Organisasi
          </div>
          <div style={{ fontSize: '13px', color: '#047857', lineHeight: '1.6' }}>
            Input nama dan foto untuk setiap jabatan. Data ini <strong>bukan akun perakun</strong> —
            murni data orang yang ditampilkan di halaman publik Struktur Organisasi.
          </div>
        </div>
      </div>

      {/* ═══ Search ═══ */}
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Cari jabatan atau nama..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          style={{
            width: '100%', maxWidth: '400px',
            padding: '10px 16px', borderRadius: '10px',
            border: '1.5px solid #E5E7EB', fontSize: '14px',
            fontFamily: 'inherit', outline: 'none', transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = '#10B981'}
          onBlur={e => e.target.style.borderColor = '#E5E7EB'}
        />
      </div>

      {/* ═══ Tab Dewan ═══ */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {TABS.map(t => {
          const tc = TAB_COLORS[t];
          const isActive = activeTab === t;
          return (
            <button
              key={t}
              onClick={() => { setActiveTab(t); setSearchQuery(''); }}
              style={{
                padding: '9px 18px', borderRadius: '12px',
                border: '2px solid', cursor: 'pointer',
                borderColor: isActive ? tc.accent : '#e5e7eb',
                background: isActive ? tc.accent : '#fff',
                color: isActive ? '#fff' : '#6B7280',
                fontWeight: '700', fontSize: '13px',
                transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', gap: '8px',
              }}
            >
              {t}
              <span style={{
                background: isActive ? 'rgba(255,255,255,0.3)' : '#f3f4f6',
                color: isActive ? '#fff' : '#9CA3AF',
                borderRadius: '8px', padding: '1px 8px',
                fontSize: '11px', fontWeight: '800',
              }}>
                {filledCount[t]}/{totalCount[t]}
              </span>
            </button>
          );
        })}
      </div>

      {/* ═══ Cards — Dewan Pengurus: tampilkan per sub-grup dengan header ═══ */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#9CA3AF' }}>Memuat data...</div>
      ) : activeTab === 'Dewan Pengurus' ? (
        <div>
          {PENGURUS_SUBGROUPS.map(sg => {
            const items = filteredJabatan.filter(j => j.group === sg);
            if (items.length === 0) return null;
            const gc = GROUP_COLORS[sg];
            const filledSg = items.filter(j => findByJobTitle(orgData, j.jabatan)).length;
            return (
              <div key={sg} style={{ marginBottom: '32px' }}>
                {/* Sub-grup header */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  marginBottom: '14px',
                }}>
                  <div style={{
                    width: '6px', height: '28px', borderRadius: '4px',
                    background: gc.accent, flexShrink: 0,
                  }} />
                  <div style={{ fontWeight: '800', fontSize: '15px', color: '#111827' }}>{sg}</div>
                  <div style={{
                    background: gc.bg, color: gc.color,
                    padding: '2px 10px', borderRadius: '8px',
                    fontSize: '11px', fontWeight: '700',
                  }}>
                    {filledSg}/{items.length} terisi
                  </div>
                  <div style={{ flex: 1, height: '1px', background: '#F3F4F6' }} />
                </div>

                {/* Grid kartu sub-grup */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '14px',
                }}>
                  {items.map((j, idx) => {
                    const person = findByJobTitle(orgData, j.jabatan);
                    const isFilled = !!person;
                    return (
                      <motion.div
                        key={j.jabatan}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.02, duration: 0.3 }}
                        style={{
                          background: '#fff', borderRadius: '16px',
                          border: `1.5px solid ${isFilled ? gc.accent + '40' : '#F3F4F6'}`,
                          padding: '20px',
                          display: 'flex', alignItems: 'center', gap: '16px',
                          transition: 'border-color 0.2s, box-shadow 0.2s',
                          boxShadow: isFilled ? `0 2px 12px ${gc.accent}12` : '0 1px 3px rgba(0,0,0,0.04)',
                        }}
                      >

                        {/* Foto */}
                        {isFilled && person.photo_url ? (
                          <img
                            src={person.photo_url}
                            alt={person.full_name}
                            style={{
                              width: '56px', height: '72px', borderRadius: '10px',
                              objectFit: 'cover', objectPosition: 'top',
                              border: `2px solid ${gc.accent}35`, flexShrink: 0,
                            }}
                          />
                        ) : (
                          <div style={{
                            width: '56px', height: '72px', borderRadius: '10px',
                            background: isFilled ? gc.bg : '#F9FAFB',
                            border: `1.5px dashed ${isFilled ? gc.accent + '40' : '#E5E7EB'}`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            flexShrink: 0, fontSize: isFilled ? '22px' : '20px',
                            fontWeight: '800', color: isFilled ? gc.accent : '#D1D5DB',
                          }}>
                            {isFilled ? person.full_name.charAt(0).toUpperCase() : '?'}
                          </div>
                        )}

                        {/* Info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            display: 'inline-block', background: gc.bg, color: gc.color,
                            padding: '2px 10px', borderRadius: '6px',
                            fontSize: '10px', fontWeight: '800',
                            textTransform: 'uppercase', letterSpacing: '0.5px',
                            marginBottom: '6px',
                          }}>
                            {j.jabatan}
                          </div>
                          {isFilled ? (
                            <>
                              <div style={{
                                fontSize: '15px', fontWeight: '700', color: '#111827',
                                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                              }}>
                                {person.full_name}
                              </div>
                              {person.region && (
                                <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}>
                                  <FaMapMarkerAlt /> {person.region}
                                </div>
                              )}
                            </>
                          ) : (
                            <div style={{ fontSize: '13px', color: '#D1D5DB', fontStyle: 'italic' }}>Belum diisi</div>
                          )}
                        </div>

                        {/* Actions */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flexShrink: 0 }}>
                          {isFilled ? (
                            <>
                              <button onClick={() => openEdit(person)}
                                style={{
                                  padding: '6px 14px', borderRadius: '8px',
                                  border: `1.5px solid ${gc.accent}40`,
                                  background: 'transparent', color: gc.accent,
                                  fontSize: '12px', fontWeight: '700', cursor: 'pointer',
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = gc.bg}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                              ><FiEdit /> Edit</button>
                              <button onClick={() => setDeleteTarget({ id: person.id, name: person.full_name, jabatan: j.jabatan })}
                                style={{
                                  padding: '6px 14px', borderRadius: '8px',
                                  border: '1.5px solid #FCA5A540',
                                  background: 'transparent', color: '#EF4444',
                                  fontSize: '12px', fontWeight: '700', cursor: 'pointer',
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = '#FEF2F2'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                              ><FiTrash2 /> Hapus</button>
                            </>
                          ) : (
                            <button onClick={() => openAdd(j.jabatan)}
                              style={{
                                padding: '8px 16px', borderRadius: '10px', border: 'none',
                                background: `linear-gradient(135deg, ${gc.accent}, ${gc.accent}CC)`,
                                color: '#fff', fontSize: '12px', fontWeight: '700',
                                cursor: 'pointer', boxShadow: `0 2px 8px ${gc.accent}30`, whiteSpace: 'nowrap',
                              }}
                              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
                              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}
                            >+ Isi</button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ─── Grid biasa untuk Dewan Pembina / Penasehat / Pertimbangan ─── */
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '16px',
        }}>
          {filteredJabatan.map((j, idx) => {
            const person = findByJobTitle(orgData, j.jabatan);
            const gc = GROUP_COLORS[j.group];
            const isFilled = !!person;
            return (
              <motion.div
                key={j.jabatan}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.02, duration: 0.3 }}
                style={{
                  background: '#fff', borderRadius: '16px',
                  border: `1.5px solid ${isFilled ? gc.accent + '40' : '#F3F4F6'}`,
                  padding: '20px', display: 'flex', alignItems: 'center', gap: '16px',
                  boxShadow: isFilled ? `0 2px 12px ${gc.accent}12` : '0 1px 3px rgba(0,0,0,0.04)',
                }}
              >
                {isFilled && person.photo_url ? (
                  <img src={person.photo_url} alt={person.full_name}
                    style={{
                      width: '56px', height: '72px', borderRadius: '10px',
                      objectFit: 'cover', objectPosition: 'top',
                      border: `2px solid ${gc.accent}35`, flexShrink: 0
                    }} />
                ) : (
                  <div style={{
                    width: '56px', height: '72px', borderRadius: '10px',
                    background: isFilled ? gc.bg : '#F9FAFB',
                    border: `1.5px dashed ${isFilled ? gc.accent + '40' : '#E5E7EB'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, fontSize: isFilled ? '22px' : '20px',
                    fontWeight: '800', color: isFilled ? gc.accent : '#D1D5DB'
                  }}>
                    {isFilled ? person.full_name.charAt(0).toUpperCase() : '?'}
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    display: 'inline-block', background: gc.bg, color: gc.color,
                    padding: '2px 10px', borderRadius: '6px', fontSize: '10px',
                    fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px',
                    marginBottom: '6px'
                  }}>{j.jabatan}</div>
                  {isFilled ? (
                    <>
                      <div style={{
                        fontSize: '15px', fontWeight: '700', color: '#111827',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                      }}>
                        {person.full_name}
                      </div>
                      {person.region && (
                        <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}><FaMapMarkerAlt /> {person.region}</div>
                      )}
                    </>
                  ) : (
                    <div style={{ fontSize: '13px', color: '#D1D5DB', fontStyle: 'italic' }}>Belum diisi</div>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flexShrink: 0 }}>
                  {isFilled ? (
                    <>
                      <button onClick={() => openEdit(person)}
                        style={{
                          padding: '6px 14px', borderRadius: '8px',
                          border: `1.5px solid ${gc.accent}40`, background: 'transparent',
                          color: gc.accent, fontSize: '12px', fontWeight: '700', cursor: 'pointer'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = gc.bg}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      ><FiEdit /> Edit</button>
                      <button onClick={() => setDeleteTarget({ id: person.id, name: person.full_name, jabatan: j.jabatan })}
                        style={{
                          padding: '6px 14px', borderRadius: '8px',
                          border: '1.5px solid #FCA5A540', background: 'transparent',
                          color: '#EF4444', fontSize: '12px', fontWeight: '700', cursor: 'pointer'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = '#FEF2F2'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      ><FiTrash2 /> Hapus</button>
                    </>
                  ) : (
                    <button onClick={() => openAdd(j.jabatan)}
                      style={{
                        padding: '8px 16px', borderRadius: '10px', border: 'none',
                        background: `linear-gradient(135deg, ${gc.accent}, ${gc.accent}CC)`,
                        color: '#fff', fontSize: '12px', fontWeight: '700', cursor: 'pointer',
                        boxShadow: `0 2px 8px ${gc.accent}30`, whiteSpace: 'nowrap'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}
                    >+ Isi</button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {filteredJabatan.length === 0 && !loading && (
        <div style={{
          textAlign: 'center', padding: '48px', color: '#9CA3AF',
          background: '#fff', borderRadius: '16px', marginTop: '8px',
        }}>
          Tidak ada jabatan yang cocok dengan pencarian &quot;{searchQuery}&quot;.
        </div>
      )}

      {/* ═══ Modal Form Tambah / Edit ═══ */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            key="modal-backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
            style={{
              position: 'fixed', inset: 0, zIndex: 9999,
              background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '20px',
            }}
          >
            <motion.div
              key="modal-content"
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: 'spring', stiffness: 300, damping: 26 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: '#fff', borderRadius: '24px',
                padding: '36px 32px 28px', maxWidth: '520px',
                width: '100%', maxHeight: '90vh', overflowY: 'auto',
                boxShadow: '0 25px 60px rgba(0,0,0,0.25)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                <div style={{
                  width: '48px', height: '48px',
                  background: editMode ? '#DBEAFE' : '#D1FAE5',
                  borderRadius: '14px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '22px',
                }}>
                  {editMode ? <FiEdit /> : '👤'}
                </div>
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#111827', margin: 0 }}>
                    {editMode ? 'Edit Data' : 'Tambah Orang'}
                  </h3>
                  <div style={{
                    fontSize: '12px', color: '#10B981', fontWeight: '700',
                    marginTop: '4px', background: '#ECFDF5',
                    display: 'inline-block', padding: '2px 8px', borderRadius: '6px',
                  }}>
                    {form.job_title}
                  </div>
                </div>
              </div>

              {error && <div className="alert error" style={{ marginBottom: '16px' }}>{error}</div>}
              {success && <div className="alert success" style={{ marginBottom: '16px' }}>{success}</div>}

              <form onSubmit={handleSubmit}>
                {/* Foto upload */}
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <div
                    onClick={() => document.getElementById('photo-input').click()}
                    style={{
                      width: '100px', height: '130px', borderRadius: '14px',
                      margin: '0 auto', overflow: 'hidden', cursor: 'pointer',
                      border: photoPreview ? '3px solid #10B981' : '2px dashed #D1D5DB',
                      background: photoPreview ? 'transparent' : '#F9FAFB',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexDirection: 'column', gap: '6px', transition: 'border-color 0.2s',
                    }}
                  >
                    {photoPreview ? (
                      <img src={photoPreview} alt="Preview"
                        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
                    ) : (
                      <>
                        <span style={{ fontSize: '28px' }}>📷</span>
                        <span style={{ fontSize: '10px', color: '#9CA3AF', fontWeight: '600' }}>Upload Foto</span>
                      </>
                    )}
                  </div>
                  <input id="photo-input" type="file" accept="image/*"
                    onChange={handlePhotoChange} style={{ display: 'none' }} />
                  {photoPreview && (
                    <button type="button"
                      onClick={() => { setPhotoFile(null); setPhotoPreview(null); }}
                      style={{
                        marginTop: '8px', background: 'none', border: 'none',
                        color: '#EF4444', fontSize: '12px', fontWeight: '600', cursor: 'pointer',
                      }}>
                      Hapus foto
                    </button>
                  )}
                </div>

                <div className="form-group">
                  <label>Nama Lengkap *</label>
                  <input value={form.full_name}
                    onChange={e => setForm({ ...form, full_name: e.target.value })}
                    placeholder="Masukkan nama lengkap" required />
                </div>

                <div className="form-group">
                  <label>Jabatan</label>
                  <input value={form.job_title} readOnly
                    style={{ background: '#F9FAFB', color: '#6B7280', cursor: 'not-allowed' }} />
                </div>

                <div className="form-group">
                  <label>Asal Daerah</label>
                  <input value={form.region}
                    onChange={e => setForm({ ...form, region: e.target.value })}
                    placeholder="Contoh: Langkat, Medan, dsb." />
                </div>

                <div className="form-group">
                  <label>Periode Kepengurusan</label>
                  <input value={form.period_year}
                    onChange={e => setForm({ ...form, period_year: e.target.value })}
                    placeholder="Contoh: 2024-2026" />
                </div>

                <div className="form-group">
                  <label>Info Tambahan</label>
                  <textarea rows="3" value={form.additional_info}
                    onChange={e => setForm({ ...form, additional_info: e.target.value })}
                    placeholder="Biografi singkat, latar belakang (opsional)" />
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                  <button type="button" onClick={() => setShowModal(false)}
                    style={{
                      flex: 1, padding: '13px', borderRadius: '12px',
                      border: '1.5px solid #E5E7EB', background: '#fff',
                      fontSize: '15px', fontWeight: '600', color: '#374151', cursor: 'pointer',
                    }}>
                    Batal
                  </button>
                  <button type="submit" disabled={saving}
                    style={{
                      flex: 1, padding: '13px', borderRadius: '12px', border: 'none',
                      background: saving ? '#9CA3AF' : 'linear-gradient(135deg, #10B981, #059669)',
                      fontSize: '15px', fontWeight: '700', color: '#fff',
                      cursor: saving ? 'not-allowed' : 'pointer',
                      boxShadow: saving ? 'none' : '0 4px 14px rgba(16,185,129,0.35)',
                    }}>
                    {saving ? 'Menyimpan...' : editMode ? 'Perbarui' : 'Simpan'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ Modal Konfirmasi Hapus ═══ */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            key="del-backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setDeleteTarget(null)}
            style={{
              position: 'fixed', inset: 0, zIndex: 9999,
              background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
            }}
          >
            <motion.div
              key="del-modal"
              initial={{ opacity: 0, scale: 0.88, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: 24 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: '#fff', borderRadius: '20px',
                padding: '40px 36px 32px', maxWidth: '420px', width: '100%',
                boxShadow: '0 25px 60px rgba(0,0,0,0.2)', textAlign: 'center',
              }}
            >
              <div style={{
                width: '64px', height: '64px',
                background: 'linear-gradient(135deg, #FEF2F2, #FEE2E2)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px', fontSize: '30px',
              }}><FiTrash2 /></div>

              <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#111827', marginBottom: '8px' }}>
                Hapus Data Ini?
              </h3>

              <div style={{
                background: '#F9FAFB', border: '1px solid #E5E7EB',
                borderRadius: '10px', padding: '12px 16px',
                marginBottom: '10px', textAlign: 'left',
              }}>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#111827' }}>
                  {deleteTarget.name}
                </div>
                <div style={{ fontSize: '12px', color: '#10B981', fontWeight: '600', marginTop: '2px' }}>
                  {deleteTarget.jabatan}
                </div>
              </div>
              <p style={{ fontSize: '13px', color: '#9CA3AF', marginBottom: '28px' }}>
                Tindakan ini tidak dapat dibatalkan.
              </p>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => setDeleteTarget(null)}
                  style={{
                    flex: 1, padding: '12px', borderRadius: '12px',
                    border: '1.5px solid #E5E7EB', background: '#fff',
                    fontSize: '15px', fontWeight: '600', color: '#374151', cursor: 'pointer',
                  }}>
                  Batal
                </button>
                <button onClick={confirmDelete}
                  style={{
                    flex: 1, padding: '12px', borderRadius: '12px', border: 'none',
                    background: 'linear-gradient(135deg, #EF4444, #DC2626)',
                    fontSize: '15px', fontWeight: '700', color: '#fff', cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(239,68,68,0.35)',
                  }}>
                  Ya, Hapus
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
