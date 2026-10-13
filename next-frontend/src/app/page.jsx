'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { FiUsers, FiBookOpen, FiGlobe, FiArrowRight, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import api from '@/api/axios';

const getImgUrl = (url, fallback) => {
  if (!url) return fallback;
  return url.startsWith('http') ? url : url;
};

// Gambar default tiap slide (fallback jika belum diupload via admin)
const SLIDE_DEFAULTS = [
  { src: '/gajah.jpg',           alt: 'Gajah Sumatera — Fauna Kebanggaan Langkat' },
  { src: '/melayu-langkat.jpg',  alt: 'Budaya Melayu Langkat' },
  { src: '/Pelaruga-langkat.jpg',alt: 'Pelaruga Langkat' },
  { src: '/gajah.jpg',           alt: 'Pemuda Penggerak Perubahan' },
  { src: '/melayu-langkat.jpg',  alt: 'Kolaborasi Tanpa Batas' },
];

const NILAI_ICONS = [<FiBookOpen key="1" />, <FiGlobe key="2" />, <FiUsers key="3" />];

function HeroCarousel({ slides }) {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((idx, dir) => {
    setDirection(dir);
    setCurrent(idx);
  }, []);

  const prev = useCallback(() => {
    const idx = (current - 1 + slides.length) % slides.length;
    goTo(idx, -1);
  }, [current, goTo, slides.length]);

  const next = useCallback(() => {
    const idx = (current + 1) % slides.length;
    goTo(idx, 1);
  }, [current, goTo, slides.length]);

  // Auto-advance setiap 5 detik
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % slides.length);
      setDirection(1);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const variants = {
    enter: (dir) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0 }),
  };

  return (
    <div
      style={{
        position: 'absolute', inset: 0, overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        paddingTop: '80px',
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slides */}
      <AnimatePresence initial={false} custom={direction} mode="sync">
        <motion.div
          key={current}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          style={{ position: 'absolute', inset: 0 }}
        >
          <Image
            src={slides[current]?.image || SLIDE_DEFAULTS[current].src}
            alt={slides[current]?.imageAlt || SLIDE_DEFAULTS[current].alt}
            fill
            style={{ objectFit: 'cover', objectPosition: 'center' }}
            priority={current === 0}
          />
          {/* Overlay gradient — transparan dengan warna #66BB6A */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, rgba(102,187,106,0.45) 0%, rgba(102,187,106,0.10) 50%, rgba(102,187,106,0.02) 100%)',
          }} />
        </motion.div>
      </AnimatePresence>

      {/* Konten teks hero */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`text-${current}`}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="container hero-content"
          style={{ position: 'relative', zIndex: 2, width: '100%' }}
        >
          <h1>{slides[current]?.title}</h1>
          <p style={{ maxWidth: 640 }}>{slides[current]?.subtitle}</p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/daftar" className="btn" style={{ background: '#fff', color: 'var(--primary-dark)' }}>
              Daftar Jadi Anggota
            </Link>
            <Link href="/login" className="btn secondary" style={{ borderColor: '#fff', color: '#fff' }}>
              Login Anggota
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Tombol Prev / Next */}
      <button
        onClick={prev}
        aria-label="Slide sebelumnya"
        style={{
          position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)',
          zIndex: 10, background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.35)', borderRadius: '50%',
          width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontSize: 22, cursor: 'pointer',
          transition: 'background 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.32)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.18)'}
      >
        <FiChevronLeft />
      </button>
      <button
        onClick={next}
        aria-label="Slide berikutnya"
        style={{
          position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)',
          zIndex: 10, background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.35)', borderRadius: '50%',
          width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontSize: 22, cursor: 'pointer',
          transition: 'background 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.32)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.18)'}
      >
        <FiChevronRight />
      </button>

      {/* Dot Indicators */}
      <div style={{
        position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', gap: 10, zIndex: 10,
      }}>
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i, i > current ? 1 : -1)}
            aria-label={`Slide ${i + 1}`}
            style={{
              width: i === current ? 28 : 10,
              height: 10,
              borderRadius: 6,
              background: i === current ? '#fff' : 'rgba(255,255,255,0.45)',
              border: 'none', cursor: 'pointer', padding: 0,
              transition: 'all 0.35s ease',
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [news, setNews] = useState([]);
  const [events, setEvents] = useState([]);
  const [siteSettings, setSiteSettings] = useState({});
  const { scrollY } = useScroll();
  const y2 = useTransform(scrollY, [0, 1000], [0, -150]);

  useEffect(() => {
    api.get('/news?limit=3')
      .then((res) => setNews(res.data.data))
      .catch(() => setNews([]));

    api.get('/events')
      .then((res) => setEvents(res.data.slice(0, 2)))
      .catch(() => setEvents([]));

    api.get('/settings')
      .then((res) => setSiteSettings(res.data))
      .catch(() => setSiteSettings({}));
  }, []);

  // Build carousel slides from settings (with fallback)
  const slides = [
    {
      title: siteSettings.carousel_1_title || 'Bangun Masa Depan Bersama Kami',
      subtitle: siteSettings.carousel_1_subtitle || 'Wadah perjuangan mahasiswa yang berkomitmen membangun bangsa lewat intelektualitas, integritas, dan aksi nyata.',
      image: siteSettings.carousel_1_image || null,
      imageAlt: siteSettings.carousel_1_title || 'Slide 1',
    },
    {
      title: siteSettings.carousel_2_title || 'Jaga Warisan Budaya Langkat',
      subtitle: siteSettings.carousel_2_subtitle || 'Himpunan Mahasiswa Langkat hadir melestarikan nilai-nilai budaya Melayu yang agung dan bermartabat.',
      image: siteSettings.carousel_2_image || null,
      imageAlt: siteSettings.carousel_2_title || 'Slide 2',
    },
    {
      title: siteSettings.carousel_3_title || 'Bersatu Untuk Langkat',
      subtitle: siteSettings.carousel_3_subtitle || 'Bersama-sama kita wujudkan Langkat yang maju, sejahtera, dan berdaya saing tinggi.',
      image: siteSettings.carousel_3_image || null,
      imageAlt: siteSettings.carousel_3_title || 'Slide 3',
    },
    {
      title: siteSettings.carousel_4_title || 'Pemuda Penggerak Perubahan',
      subtitle: siteSettings.carousel_4_subtitle || 'Generasi muda Langkat yang kritis dan berdedikasi siap membawa perubahan nyata untuk tanah kelahiran.',
      image: siteSettings.carousel_4_image || null,
      imageAlt: siteSettings.carousel_4_title || 'Slide 4',
    },
    {
      title: siteSettings.carousel_5_title || 'Kolaborasi Tanpa Batas',
      subtitle: siteSettings.carousel_5_subtitle || 'Bersinergi dengan berbagai elemen masyarakat untuk mewujudkan Langkat yang lebih maju dan berdaya saing.',
      image: siteSettings.carousel_5_image || null,
      imageAlt: siteSettings.carousel_5_title || 'Slide 5',
    },
  ];

  // Build nilai organisasi from settings (with fallback)
  const nilaiItems = [
    {
      icon: NILAI_ICONS[0],
      title: siteSettings.nilai_1_title || 'Intelektualitas',
      desc: siteSettings.nilai_1_desc || 'Mengembangkan pemikiran yang kritis, inovatif, dan berlandaskan pada ilmu pengetahuan untuk solusi kebangsaan.',
    },
    {
      icon: NILAI_ICONS[1],
      title: siteSettings.nilai_2_title || 'Kepemimpinan',
      desc: siteSettings.nilai_2_desc || 'Mencetak kader pemimpin yang tangguh, visioner, dan mampu memberikan arah bagi kemajuan peradaban.',
    },
    {
      icon: NILAI_ICONS[2],
      title: siteSettings.nilai_3_title || 'Aksi Nyata',
      desc: siteSettings.nilai_3_desc || 'Tidak hanya berwacana, namun turun langsung ke masyarakat membawa perubahan yang positif dan terukur.',
    },
  ];

  const nilaiTitle = siteSettings.nilai_section_title || 'Nilai Organisasi';
  const nilaiSubtitle = siteSettings.nilai_section_subtitle || 'Tiga pilar utama yang menjadi pondasi kuat pergerakan kami';

  return (
    <>
      <section className="hero">
        <HeroCarousel slides={slides} />
      </section>

      <section style={{ background: '#fff', position: 'relative', zIndex: 5 }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <motion.h2 className="section-title" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>{nilaiTitle}</motion.h2>
            <p className="section-subtitle">{nilaiSubtitle}</p>
          </div>

          <div className="features-grid">
            {nilaiItems.map((item, i) => (
              <motion.div
                key={i}
                className="feature-card"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i + 1) * 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{
                  y: -14,
                  scale: 1.03,
                  transition: { type: 'spring', stiffness: 320, damping: 18 },
                }}
                whileTap={{ scale: 0.97, transition: { duration: 0.12 } }}
              >
                <div className="feature-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ background: 'var(--bg-main)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
            <div>
              <motion.h2 className="section-title" style={{ textAlign: 'left', paddingBottom: '12px' }} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                Berita Terbaru
              </motion.h2>
              <p className="section-subtitle" style={{ textAlign: 'left', margin: 0 }}>Kabar terkini seputar pergerakan dan kegiatan.</p>
            </div>
            <Link href="/berita" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: '600' }}>
              Lihat Semua <FiArrowRight />
            </Link>
          </div>

          {news.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Belum ada berita yang dipublikasikan.</p>
          ) : (
            <div className="news-grid">
              {news.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: index * 0.15 }}
                  style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
                >
                  <Link href={`/berita/${item.slug}`} className="news-card">
                    <img src={getImgUrl(item.image_url, 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80')} alt={item.title} />
                    <div className="body">
                      <span className="category">{item.category}</span>
                      <h3>{item.title}</h3>
                      <div className="date">{new Date(item.published_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SEKSI KEGIATAN MENDATANG */}
      <section style={{ background: '#f8f9fa' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
            <div>
              <motion.h2 className="section-title" style={{ textAlign: 'left', paddingBottom: '12px' }} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                Kegiatan Mendatang
              </motion.h2>
              <p className="section-subtitle" style={{ textAlign: 'left', margin: 0 }}>Jangan lewatkan acara dan program dari kami.</p>
            </div>
            <Link href="/kegiatan" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: '600' }}>
              Lihat Semua <FiArrowRight />
            </Link>
          </div>

          {events.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Belum ada kegiatan yang dijadwalkan.</p>
          ) : (
            <div className="news-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))' }}>
              {events.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: index * 0.15 }}
                >
                  <Link href={`/kegiatan/${item.slug}`} className="news-card">
                    <img src={getImgUrl(item.image_url, 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80')} alt={item.title} />
                    <div className="body">
                      <h3>{item.title}</h3>
                      <div className="date" style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                          {new Date(item.event_date).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                          {item.location}
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

    </>
  );
}
