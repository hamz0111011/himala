'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiSearch } from 'react-icons/fi';
import api from '@/api/axios';

const getImgUrl = (url, fallback) => {
  if (!url) return fallback;
  return url.startsWith('http') ? url : url;
};

export default function NewsList() {
  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const params = new URLSearchParams({ page: String(page), limit: '9' });
    if (selectedCategory) params.set('category', selectedCategory);
    if (searchQuery) params.set('search', searchQuery);

    api.get(`/news?${params.toString()}`).then((res) => {
      setNews(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
      if (Array.isArray(res.data.categories)) {
        setCategories(res.data.categories);
      }
    });
  }, [page, selectedCategory, searchQuery]);

  return (
    <section className="container" style={{ paddingTop: '100px', paddingBottom: '60px' }}>
      <h2>Berita</h2>

      {/* Pencarian & Filter Kategori */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', margin: '18px 0 28px' }}>
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 400 }}>
          <FiSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari judul atau isi berita..."
            style={{
              width: '100%',
              padding: '10px 14px 10px 38px',
              borderRadius: 10,
              border: '1.5px solid #e5e7eb',
              fontSize: 14,
              outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className="btn secondary"
            style={{
              padding: '8px 14px',
              fontSize: 13,
              background: selectedCategory === '' ? 'var(--primary)' : undefined,
              color: selectedCategory === '' ? '#fff' : undefined,
            }}
            onClick={() => {
              setSelectedCategory('');
              setPage(1);
            }}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className="btn secondary"
              style={{
                padding: '8px 14px',
                fontSize: 13,
                background: selectedCategory === cat ? 'var(--primary)' : undefined,
                color: selectedCategory === cat ? '#fff' : undefined,
              }}
              onClick={() => {
                setSelectedCategory(cat);
                setPage(1);
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {news.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>Tidak ada berita yang sesuai dengan filter.</p>
      ) : (
        <div className="news-grid">
          {news.map((item) => (
            <Link href={`/berita/${item.slug}`} key={item.id} className="news-card">
              <div style={{ position: 'relative', width: '100%', height: 200 }}>
                <Image
                  src={getImgUrl(item.image_url, '/logo-himala.png')}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  style={{ objectFit: 'cover' }}
                />
              </div>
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
        <div style={{ marginTop: 24, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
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
