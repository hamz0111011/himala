'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/api/axios';

const getImgUrl = (url, fallback) => {
  if (!url) return fallback;
  return url.startsWith('http') ? url : url;
};

export default function NewsList() {
  const [news, setNews] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    api.get(`/news?page=${page}&limit=9`).then((res) => {
      setNews(res.data.data);
      setTotalPages(res.data.totalPages || 1);
    });
  }, [page]);

  return (
    <section className="container" style={{ paddingTop: '100px' }}>
      <h2>Berita</h2>
      {news.length === 0 ? (
        <p>Belum ada berita.</p>
      ) : (
        <div className="news-grid">
          {news.map((item) => (
            <Link href={`/berita/${item.slug}`} key={item.id} className="news-card">
              <img src={getImgUrl(item.image_url, 'https://placehold.co/400x200?text=Berita')} alt={item.title} />
              <div className="body">
                <div className="category">{item.category}</div>
                <h3>{item.title}</h3>
                <div className="date">{new Date(item.published_at).toLocaleDateString('id-ID')}</div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div style={{ marginTop: 24, display: 'flex', gap: 8 }}>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              className="btn secondary"
              style={{ opacity: p === page ? 1 : 0.6 }}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
