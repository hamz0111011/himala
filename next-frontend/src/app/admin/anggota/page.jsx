'use client';
import { useEffect, useState } from 'react';
import api from '@/api/axios';

const STATUS_TABS = [
  { key: 'semua', label: 'Semua' },
  { key: 'pending', label: 'Menunggu Verifikasi' },
  { key: 'aktif', label: 'Aktif' },
  { key: 'nonaktif', label: 'Nonaktif' },
];

const STATUS_COLORS = {
  aktif:    { bg: '#e6f4ea', color: '#1e8e3e' },
  nonaktif: { bg: '#fce8e6', color: '#d93025' },
  pending:  { bg: '#fff8e1', color: '#f59e0b' },
};

export default function MembersManage() {
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState('semua');
  const [actionLoading, setActionLoading] = useState(null);

  function loadMembers() {
    api.get('/members').then((res) => setMembers(res.data)).catch(() => {});
  }

  useEffect(loadMembers, []);

  const filtered = activeTab === 'semua'
    ? members
    : members.filter((m) => m.status === activeTab);

  // Hitung jumlah per tab
  const counts = {
    semua: members.length,
    pending: members.filter((m) => m.status === 'pending').length,
    aktif: members.filter((m) => m.status === 'aktif').length,
    nonaktif: members.filter((m) => m.status === 'nonaktif').length,
  };

  async function changeStatus(member, newStatus) {
    setActionLoading(member.id + newStatus);
    const formData = new FormData();
    formData.append('status', newStatus);
    try {
      await api.put(`/members/${member.id}`, formData);
      loadMembers();
    } finally {
      setActionLoading(null);
    }
  }

  async function toggleNewsManager(member) {
    const newVal = !member.can_manage_news;
    setActionLoading(member.id + 'news');
    const formData = new FormData();
    formData.append('can_manage_news', String(newVal));
    try {
      await api.put(`/members/${member.id}`, formData);
      loadMembers();
    } finally {
      setActionLoading(null);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Hapus akun anggota ini? Tindakan ini tidak dapat dibatalkan.')) return;
    setActionLoading(id + 'delete');
    try {
      await api.delete(`/members/${id}`);
      loadMembers();
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div>
      <div className="admin-header">
        <h2>Kelola Anggota</h2>
        {counts.pending > 0 && (
          <div style={{
            background: '#fff8e1',
            border: '1px solid #fcd34d',
            color: '#92400e',
            borderRadius: '8px',
            padding: '8px 16px',
            fontSize: '14px',
            fontWeight: '600',
          }}>
            ⏳ {counts.pending} anggota menunggu verifikasi
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '8px 18px',
              borderRadius: '20px',
              border: '2px solid',
              borderColor: activeTab === tab.key ? 'var(--primary)' : '#e5e7eb',
              background: activeTab === tab.key ? 'var(--primary)' : '#fff',
              color: activeTab === tab.key ? '#fff' : 'var(--text-muted)',
              fontWeight: '600',
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            {tab.label}
            <span style={{
              background: activeTab === tab.key ? 'rgba(255,255,255,0.3)' : '#f3f4f6',
              color: activeTab === tab.key ? '#fff' : '#6b7280',
              borderRadius: '10px',
              padding: '1px 8px',
              fontSize: '12px',
              fontWeight: '700',
            }}>
              {counts[tab.key]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: '12px', padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
          Tidak ada anggota{activeTab !== 'semua' ? ` dengan status "${activeTab}"` : ''}.
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Foto</th>
              <th>Nama</th>
              <th>Jabatan</th>
              <th>Email</th>
              <th>Wilayah</th>
              <th>Terdaftar</th>
              <th>Status</th>
              <th>Pengelola Berita</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => {
              const sc = STATUS_COLORS[m.status] || { bg: '#f3f4f6', color: '#6b7280' };
              return (
                <tr key={m.id}>
                  <td>
                    {m.photo_url ? (
                      <img src={m.photo_url} alt={m.full_name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '50%' }} />
                    ) : (
                      <div style={{ width: '40px', height: '40px', background: 'var(--primary-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', color: 'var(--primary-dark)', fontSize: '16px' }}>
                        {m.full_name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </td>
                  <td style={{ fontWeight: '600' }}>{m.full_name}</td>
                  <td>{m.job_title || '-'}</td>
                  <td>{m.email}</td>
                  <td>{m.region || '-'}</td>
                  <td style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    {new Date(m.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td>
                    <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: '20px', background: sc.bg, color: sc.color, fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {m.status === 'pending' ? 'Pending' : m.status}
                    </span>
                  </td>
                  <td>
                    {m.status === 'aktif' ? (
                      <button
                        onClick={() => toggleNewsManager(m)}
                        disabled={!!actionLoading}
                        style={{
                          padding: '4px 12px',
                          borderRadius: '20px',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: '700',
                          background: m.can_manage_news ? '#e6f4ea' : '#f3f4f6',
                          color: m.can_manage_news ? '#1e8e3e' : '#6b7280',
                          transition: 'all 0.2s',
                        }}
                      >
                        {actionLoading === m.id + 'news'
                          ? '...'
                          : m.can_manage_news ? '✓ Diizinkan' : 'Tidak'}
                      </button>
                    ) : (
                      <span style={{ color: '#9ca3af', fontSize: '12px' }}>—</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {m.status === 'pending' && (
                        <button
                          className="btn"
                          style={{ padding: '6px 14px', fontSize: '13px' }}
                          disabled={!!actionLoading}
                          onClick={() => changeStatus(m, 'aktif')}
                        >
                          {actionLoading === m.id + 'aktif' ? '...' : '✓ Aktifkan'}
                        </button>
                      )}
                      {m.status === 'aktif' && (
                        <button
                          className="btn secondary"
                          style={{ padding: '6px 14px', fontSize: '13px' }}
                          disabled={!!actionLoading}
                          onClick={() => changeStatus(m, 'nonaktif')}
                        >
                          {actionLoading === m.id + 'nonaktif' ? '...' : 'Nonaktifkan'}
                        </button>
                      )}
                      {m.status === 'nonaktif' && (
                        <button
                          className="btn"
                          style={{ padding: '6px 14px', fontSize: '13px' }}
                          disabled={!!actionLoading}
                          onClick={() => changeStatus(m, 'aktif')}
                        >
                          {actionLoading === m.id + 'aktif' ? '...' : 'Aktifkan'}
                        </button>
                      )}
                      <button
                        className="btn danger"
                        style={{ padding: '6px 14px', fontSize: '13px' }}
                        disabled={!!actionLoading}
                        onClick={() => handleDelete(m.id)}
                      >
                        {actionLoading === m.id + 'delete' ? '...' : 'Hapus'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
