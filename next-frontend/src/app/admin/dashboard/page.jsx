'use client';
import { useEffect, useState } from 'react';
import api from '@/api/axios';

export default function Dashboard() {
  const [newsCount, setNewsCount] = useState(0);
  const [memberCount, setMemberCount] = useState(0);
  const [logs, setLogs] = useState([]);
  const [logPage, setLogPage] = useState(1);
  const [logTotalPages, setLogTotalPages] = useState(1);

  useEffect(() => {
    api.get('/news?limit=1').then((res) => setNewsCount(res.data.total || 0));
    api.get('/members').then((res) => setMemberCount(Array.isArray(res.data) ? res.data.length : (res.data.total || 0)));
  }, []);

  useEffect(() => {
    api.get(`/admin/logs?page=${logPage}&limit=10`)
      .then((res) => {
        setLogs(res.data.data || []);
        setLogTotalPages(res.data.totalPages || 1);
      })
      .catch(() => setLogs([]));
  }, [logPage]);

  return (
    <div>
      <h2 style={{ marginBottom: 20 }}>Ringkasan</h2>
      <div style={{ display: 'flex', gap: 20, marginBottom: 32, flexWrap: 'wrap' }}>
        <div style={{ background: '#fff', padding: 24, borderRadius: 10, flex: '1 1 200px' }}>
          <div style={{ fontSize: 13, color: '#6b7268' }}>Total Berita</div>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#0f6e56' }}>{newsCount}</div>
        </div>
        <div style={{ background: '#fff', padding: 24, borderRadius: 10, flex: '1 1 200px' }}>
          <div style={{ fontSize: 13, color: '#6b7268' }}>Total Anggota</div>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#0f6e56' }}>{memberCount}</div>
        </div>
      </div>

      <div style={{ background: '#fff', padding: 24, borderRadius: 12 }}>
        <h3 style={{ marginBottom: 16 }}>Log Aktivitas Admin Terbaru</h3>
        {logs.length === 0 ? (
          <p style={{ color: '#6b7280', fontSize: 14 }}>Belum ada catatan aktivitas admin.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Admin</th>
                  <th>Aksi</th>
                  <th>Target</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{new Date(log.created_at).toLocaleString('id-ID')}</td>
                    <td>{log.admin_username || '-'}</td>
                    <td><strong>{log.action}</strong></td>
                    <td>{log.target_type ? `${log.target_type}${log.target_id ? ` #${log.target_id}` : ''}` : '-'}</td>
                    <td>{log.details || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {logTotalPages > 1 && (
          <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn secondary"
              disabled={logPage <= 1}
              onClick={() => setLogPage((p) => Math.max(1, p - 1))}
            >
              Sebelumnya
            </button>
            <span style={{ alignSelf: 'center', fontSize: 13, color: '#6b7280' }}>
              Halaman {logPage} dari {logTotalPages}
            </span>
            <button
              type="button"
              className="btn secondary"
              disabled={logPage >= logTotalPages}
              onClick={() => setLogPage((p) => Math.min(logTotalPages, p + 1))}
            >
              Berikutnya
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
