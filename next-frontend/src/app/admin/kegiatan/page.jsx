'use client';
import { useEffect, useState } from 'react';
import api from '@/api/axios';

const emptyForm = { id: null, title: '', description: '', event_date: '', location: '', image_url: '' };

export default function EventsManage() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  function loadEvents() {
    api.get('/events').then((res) => setEvents(res.data));
  }

  useEffect(loadEvents, []);

  function openCreate() {
    setForm(emptyForm);
    setFile(null);
    setShowForm(true);
    setError('');
  }

  async function openEdit(item) {
    const res = await api.get(`/events/${item.slug}`);
    setForm({
      id: res.data.id,
      title: res.data.title,
      description: res.data.description,
      event_date: new Date(res.data.event_date).toISOString().slice(0, 16),
      location: res.data.location,
      image_url: res.data.image_url || '',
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
    formData.append('description', form.description);
    formData.append('event_date', form.event_date);
    formData.append('location', form.location);
    if (form.image_url) formData.append('image_url', form.image_url);
    if (file) formData.append('image', file);

    try {
      if (form.id) {
        await api.put(`/events/${form.id}`, formData);
      } else {
        await api.post('/events', formData);
      }
      setShowForm(false);
      loadEvents();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan kegiatan.');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Hapus kegiatan ini?')) return;
    await api.delete(`/events/${id}`);
    loadEvents();
  }

  return (
    <div>
      <div className="admin-header">
        <h2>Kelola Kegiatan</h2>
        <button className="btn" onClick={openCreate}>+ Tambah Kegiatan</button>
      </div>

      {showForm && (
        <div style={{ background: '#fff', padding: 24, borderRadius: 10, marginBottom: 24 }}>
          {error && <div className="alert error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Judul Kegiatan</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Tanggal & Waktu</label>
              <input type="datetime-local" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Lokasi</label>
              <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Poster Kegiatan</label>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} style={{ marginBottom: '8px' }} />
              <div style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>Atau masukkan URL gambar:</div>
              <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
            </div>
            <div className="form-group">
              <label>Deskripsi</label>
              <textarea rows="6" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            </div>
            <button className="btn" type="submit">Simpan</button>{' '}
            <button className="btn secondary" type="button" onClick={() => setShowForm(false)}>Batal</button>
          </form>
        </div>
      )}

      <table>
        <thead>
          <tr><th>Judul</th><th>Tanggal</th><th>Lokasi</th><th>Aksi</th></tr>
        </thead>
        <tbody>
          {events.map((item) => (
            <tr key={item.id}>
              <td>{item.title}</td>
              <td>{new Date(item.event_date).toLocaleString('id-ID')}</td>
              <td>{item.location}</td>
              <td>
                <button className="btn secondary" onClick={() => openEdit(item)}>Edit</button>{' '}
                <button className="btn danger" onClick={() => handleDelete(item.id)}>Hapus</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
