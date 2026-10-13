'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {   useParams,   } from 'next/navigation';
import { motion } from 'framer-motion';
import api from '@/api/axios';
import { FiCalendar, FiMapPin, FiArrowLeft } from 'react-icons/fi';

export default function EventDetail() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get(`/events/${slug}`)
      .then(res => setEvent(res.data))
      .catch(() => setError(true));
  }, [slug]);

  function getImgUrl(url) {
    if (!url) return 'https://via.placeholder.com/1200x600?text=Event+Organisasi';
    if (url.startsWith('http')) return url;
    return url;
  }

  if (error) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <h2>Kegiatan tidak ditemukan.</h2>
        <Link href="/kegiatan" className="btn" style={{ marginTop: '20px' }}>Kembali</Link>
      </div>
    );
  }

  if (!event) return null;

  return (
    <motion.div className="page-transition" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '120px 20px 60px' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <Link href="/kegiatan" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: '600', marginBottom: '30px', textDecoration: 'none' }}>
          <FiArrowLeft /> Kembali ke Daftar Kegiatan
        </Link>
        
        <h1 style={{ fontSize: '2.5rem', color: 'var(--text-main)', marginBottom: '20px', lineHeight: '1.2' }}>{event.title}</h1>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '30px', padding: '15px 20px', background: '#f8f9fa', borderRadius: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#555', fontWeight: '500' }}>
            <FiCalendar style={{ color: 'var(--primary)' }} /> 
            {new Date(event.event_date).toLocaleString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#555', fontWeight: '500' }}>
            <FiMapPin style={{ color: 'var(--primary)' }} /> 
            {event.location}
          </div>
        </div>

        <div style={{ width: '100%', height: '400px', borderRadius: '20px', overflow: 'hidden', marginBottom: '40px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
          <img src={getImgUrl(event.image_url)} alt={event.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>

        <div style={{ fontSize: '1.1rem', lineHeight: '1.8', color: 'var(--text-main)', whiteSpace: 'pre-wrap' }}>
          {event.description}
        </div>
      </div>
    </motion.div>
  );
}
