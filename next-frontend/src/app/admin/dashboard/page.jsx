'use client';
import { useEffect, useState } from 'react';
import api from '@/api/axios';

export default function Dashboard() {
  const [newsCount, setNewsCount] = useState(0);
  const [memberCount, setMemberCount] = useState(0);

  useEffect(() => {
    api.get('/news?limit=1').then((res) => setNewsCount(res.data.total));
    api.get('/members').then((res) => setMemberCount(res.data.length));
  }, []);

  return (
    <div>
      <h2 style={{ marginBottom: 20 }}>Ringkasan</h2>
      <div style={{ display: 'flex', gap: 20 }}>
        <div style={{ background: '#fff', padding: 24, borderRadius: 10, flex: 1 }}>
          <div style={{ fontSize: 13, color: '#6b7268' }}>Total Berita</div>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#0f6e56' }}>{newsCount}</div>
        </div>
        <div style={{ background: '#fff', padding: 24, borderRadius: 10, flex: 1 }}>
          <div style={{ fontSize: 13, color: '#6b7268' }}>Total Anggota</div>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#0f6e56' }}>{memberCount}</div>
        </div>
      </div>
    </div>
  );
}
