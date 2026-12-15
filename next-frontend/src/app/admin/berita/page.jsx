'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/api/axios';

const emptyForm = { id: null, title: '', excerpt: '', content: '', image_url: '', category: 'PP KAMMI' };

export default function NewsManage() {
  const [news, setNews] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, title }

  function loadNews() {
    api.get('/news?limit=100').then((res) => setNews(res.data.data));
  }

  useEffect(loadNews, []);

  function openCreate() {
    setForm(emptyForm);
    setFile(null);
    setShowForm(true);
    setError('');
  }

  async function openEdit(item) {
    const res = await api.get(`/news/${item.slug}`);
    setForm({
      id: res.data.id,
      title: res.data.title,
      excerpt: res.data.excerpt || '',
      content: res.data.content,
      image_url: res.data.image_url || '',
      category: res.data.category,
    });
    setFile(null);
    setShowForm(true);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    
    const formData = new FormData();
    formData.append('title', form.title);
    formData.append('category', form.category);
    formData.append('excerpt', form.excerpt);
    formData.append('content', form.content);
    if (form.image_url) formData.append('image_url', form.image_url);
    if (file) formData.append('image', file);

    try {
      if (form.id) {
        await api.put(`/news/${form.id}`, formData);
      } else {
        await api.post('/news', formData);
      }
      setShowForm(false);
      loadNews();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan berita.');
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    await api.delete(`/news/${deleteTarget.id}`);
    setDeleteTarget(null);
    loadNews();
  }

  return (
    <div>
      {/* ── Custom Delete Confirmation Modal ── */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            key="delete-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeleteTarget(null)}
            style={{
              position: 'fixed', inset: 0, zIndex: 9999,
              background: 'rgba(0,0,0,0.45)',
              backdropFilter: 'blur(4px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '20px',
            }}
          >
            <motion.div
              key="delete-modal"
              initial={{ opacity: 0, scale: 0.88, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: 24 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: '#fff',
                borderRadius: '20px',
                padding: '40px 36px 32px',
                maxWidth: '420px',
                width: '100%',
                boxShadow: '0 25px 60px rgba(0,0,0,0.2)',
                textAlign: 'center',
              }}
            >
              {/* Icon */}
              <div style={{
                width: '64px', height: '64px',
                background: 'linear-gradient(135deg, #FEF2F2, #FEE2E2)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px',
                fontSize: '30px',
              }}>
                🗑️
              </div>

              {/* Title */}
              <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#111827', marginBottom: '8px' }}>
                Hapus Berita Ini?
              </h3>

              {/* Subtitle */}
              <p style={{ fontSize: '14px', color: '#6B7280', lineHeight: '1.6', marginBottom: '8px' }}>
                Anda akan menghapus berita:
              </p>
              <p style={{
                fontSize: '14px', fontWeight: '600', color: '#374151',
                background: '#F9FAFB', border: '1px solid #E5E7EB',
                borderRadius: '10px', padding: '10px 16px',
                marginBottom: '28px', lineHeight: '1.5',
              }}>
                "{deleteTarget.title}"
              </p>
              <p style={{ fontSize: '13px', color: '#9CA3AF', marginBottom: '28px', marginTop: '-16px' }}>
                Tindakan ini tidak dapat dibatalkan.
              </p>

              {/* Buttons */}
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => setDeleteTarget(null)}
                  style={{
                    flex: 1, padding: '12px', borderRadius: '12px',
                    border: '1.5px solid #E5E7EB', background: '#fff',
                    fontSize: '15px', fontWeight: '600', color: '#374151',
                    cursor: 'pointer', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#F9FAFB'; e.currentTarget.style.borderColor = '#D1D5DB'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#E5E7EB'; }}
                >
                  Batal
                </button>
                <button
                  onClick={confirmDelete}
                  style={{
                    flex: 1, padding: '12px', borderRadius: '12px',
                    border: 'none', background: 'linear-gradient(135deg, #EF4444, #DC2626)',
                    fontSize: '15px', fontWeight: '700', color: '#fff',
                    cursor: 'pointer', transition: 'all 0.2s',
                    boxShadow: '0 4px 14px rgba(239,68,68,0.35)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(239,68,68,0.45)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(239,68,68,0.35)'; }}
                >
                  Ya, Hapus
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="admin-header">
        <h2>Kelola Berita</h2>
        <button className="btn" onClick={openCreate}>+ Tambah Berita</button>
      </div>

      {showForm && (
        <div style={{ background: '#fff', padding: 24, borderRadius: 10, marginBottom: 24 }}>
          {error && <div className="alert error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Judul</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Kategori</label>
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Ringkasan</label>
              <input value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Gambar Berita</label>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} style={{ marginBottom: '8px' }} />
              <div style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>Atau masukkan URL gambar:</div>
              <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
            </div>
            <div className="form-group">
              <label>Isi Berita</label>
              <textarea rows="6" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required />
            </div>
            <button className="btn" type="submit">Simpan</button>{' '}
            <button className="btn secondary" type="button" onClick={() => setShowForm(false)}>Batal</button>
          </form>
        </div>
      )}

      <table>
        <thead>
          <tr><th>Judul</th><th>Kategori</th><th>Tanggal</th><th></th></tr>
        </thead>
        <tbody>
          {news.map((item) => (
            <tr key={item.id}>
              <td>{item.title}</td>
              <td>{item.category}</td>
              <td>{new Date(item.published_at).toLocaleDateString('id-ID')}</td>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button className="btn secondary" onClick={() => openEdit(item)} style={{ padding: '8px 16px', fontSize: '13px', borderRadius: '20px' }}>Edit</button>
                  <button
                    className="btn danger"
                    onClick={() => setDeleteTarget({ id: item.id, title: item.title })}
                    style={{ padding: '8px 16px', fontSize: '13px', borderRadius: '20px' }}
                  >
                    Hapus
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

