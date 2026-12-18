'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/api/axios';
import { FiCalendar, FiMapPin } from 'react-icons/fi';

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    api.get(`/events?page=${page}&limit=9`)
      .then((res) => {
        setEvents(res.data.data || []);
        setTotalPages(res.data.totalPages || 1);
      })
      .catch((err) => console.error(err));
  }, [page]);

  function getImgUrl(url) {
    if (!url) return '/logo-himala.png';
    return url;
  }

  return (
    <div className="page-transition" style={{ minHeight: '100vh', padding: '100px 20px', background: '#f8f9fa' }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: '3rem', color: 'var(--text-main)', marginBottom: '15px' }}>
            Kegiatan & Acara
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
            Ikuti dan saksikan berbagai kegiatan terbaru dari organisasi kami.
          </motion.p>
        </div>

        <div className="news-grid">
          {events.length === 0 ? (
            <div style={{ textAlign: 'center', gridColumn: '1 / -1', padding: '50px 0', color: '#888' }}>Belum ada kegiatan yang dijadwalkan.</div>
          ) : (
            events.map((event, i) => (
              <motion.div
                key={event.id}
                className="news-card"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -10 }}
              >
                <div style={{ position: 'relative', width: '100%', height: 200 }}>
                  <Image
                    src={getImgUrl(event.image_url)}
                    alt={event.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    style={{ objectFit: 'cover' }}
                  />
                </div>
                <div className="body">
                  <h3>{event.title}</h3>
                  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px', marginTop: '12px' }}>
                    <div className="date" style={{ flexDirection: 'column', gap: '6px', margin: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FiCalendar /> {new Date(event.event_date).toLocaleString('id-ID')}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <FiMapPin /> {event.location}
                      </div>
                    </div>
                    <Link href={`/kegiatan/${event.slug}`} className="btn" style={{ flexShrink: 0 }}>Lihat Detail</Link>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {totalPages > 1 && (
          <div style={{ marginTop: 28, display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                className="btn secondary"
                style={{ opacity: p === page ? 1 : 0.6 }}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
