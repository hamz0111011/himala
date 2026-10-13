'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import api from '@/api/axios';

const getImgUrl = (url) => {
  if (!url) return '';
  return url.startsWith('http') ? url : url;
};

export default function NewsDetail() {
  const { slug } = useParams();
  const [item, setItem] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api.get(`/news/${slug}`)
      .then((res) => setItem(res.data))
      .catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) return <section className="container" style={{ paddingTop: '100px' }}><p>Berita tidak ditemukan.</p></section>;
  if (!item) return <section className="container" style={{ paddingTop: '100px' }}><p>Memuat...</p></section>;

  return (
    <section className="container" style={{ maxWidth: 720, paddingTop: '100px', paddingBottom: '60px' }}>
      <div className="category" style={{ marginBottom: '8px' }}>{item.category}</div>
      <h1 style={{ margin: '8px 0 12px', lineHeight: 1.3 }}>{item.title}</h1>

      {/* Meta: tanggal + penanggung jawab */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <div className="date" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          {new Date(item.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
        {item.author_name && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: 'var(--text-muted)' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
            <span>Penanggung Jawab: <strong style={{ color: 'var(--primary-dark)' }}>{item.author_name}</strong></span>
          </div>
        )}
      </div>

      {item.image_url && (
        <img src={getImgUrl(item.image_url)} alt={item.title} style={{ width: '100%', borderRadius: 10, marginBottom: 24, maxHeight: '400px', objectFit: 'cover' }} />
      )}
      <div style={{ whiteSpace: 'pre-line', lineHeight: 1.8, fontSize: '16px', color: '#374151' }}>{item.content}</div>
    </section>
  );
}
