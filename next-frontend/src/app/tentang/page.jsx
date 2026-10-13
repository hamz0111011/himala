'use client';
import { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { FiTarget, FiEye, FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import api from '@/api/axios';

export default function About() {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);
  const [s, setS] = useState({});

  useEffect(() => {
    api.get('/settings')
      .then(res => setS(res.data))
      .catch(() => setS({}));
  }, []);

  const heroSubtitle = s.tentang_hero_subtitle || 'Sejarah, Visi, dan Misi yang menyatukan setiap langkah dan perjuangan kami.';
  const sejarahImage = s.tentang_sejarah_image || '/sejarah.jpg';
  const sejarahP1 = s.tentang_sejarah_p1 || 'Himpunan Mahasiswa Langkat merupakan wadah bagi mahasiswa asal Kabupaten Langkat untuk membangun kebersamaan, mengembangkan potensi, serta menumbuhkan kepedulian terhadap daerah.';
  const sejarahP2 = s.tentang_sejarah_p2 || 'Kami percaya bahwa mahasiswa bukan hanya generasi penerus, tetapi juga bagian dari perubahan yang dapat memberikan dampak positif bagi lingkungan dan masyarakat. Melalui kegiatan organisasi, pendidikan, sosial, budaya, dan pengembangan kepemudaan, kami berkomitmen menciptakan generasi mahasiswa Langkat yang aktif, berintegritas, dan mampu berkontribusi.';
  const sejarahP3 = s.tentang_sejarah_p3 || '';
  const tahunBerdiri = s.tentang_sejarah_tahun_berdiri || '';
  const pendiri = s.tentang_sejarah_pendiri || '';
  const visi = s.tentang_visi || 'Mewujudkan organisasi mahasiswa yang progresif, inklusif, dan berdampak nyata dalam mencetak pemimpin bangsa yang berintegritas.';
  const misi1 = s.tentang_misi_1 || 'Membangun kapasitas intelektual dan kepemimpinan setiap anggota melalui diskursus dan pelatihan berkelanjutan.';
  const misi2 = s.tentang_misi_2 || 'Mendorong peran aktif mahasiswa dalam pengabdian masyarakat dan advokasi isu-isu kebangsaan.';
  const misi3 = s.tentang_misi_3 || 'Menjalin kolaborasi strategis dengan berbagai elemen untuk memperluas jaringan dan dampak positif.';

  return (
    <>
      <section className="hero" style={{ minHeight: '50vh', paddingTop: '150px' }}>
        <motion.div
          style={{
            y: y1,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'url("/tentangkami.png")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.4,
            zIndex: 0
          }}
        />
        <div className="container hero-content" style={{ zIndex: 2 }}>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Tentang Kami
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            style={{ maxWidth: '600px' }}
          >
            {heroSubtitle}
          </motion.p>
        </div>
      </section>

      <section style={{ background: '#fff', position: 'relative', zIndex: 5 }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '50px', alignItems: 'center' }}>
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="section-title" style={{ textAlign: 'left' }}>Sejarah Pergerakan</h2>

              {/* Badge tahun berdiri & pendiri jika ada */}
              {(tahunBerdiri || pendiri) && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
                  {tahunBerdiri && (
                    <span style={{
                      background: '#d1fae5', color: '#047857',
                      borderRadius: 8, padding: '4px 12px',
                      fontSize: 13, fontWeight: 700,
                    }}>
                      📅 Berdiri {tahunBerdiri}
                    </span>
                  )}
                  {pendiri && (
                    <span style={{
                      background: '#eff6ff', color: '#1d4ed8',
                      borderRadius: 8, padding: '4px 12px',
                      fontSize: 13, fontWeight: 700,
                    }}>
                      👤 Pendiri: {pendiri}
                    </span>
                  )}
                </div>
              )}

              <p style={{ fontSize: '18px', lineHeight: '1.8', color: 'var(--text-muted)', marginBottom: '20px' }}>
                {sejarahP1}
              </p>
              <p style={{ fontSize: '18px', lineHeight: '1.8', color: 'var(--text-muted)', marginBottom: sejarahP3 ? '20px' : 0 }}>
                {sejarahP2}
              </p>
              {sejarahP3 && (
                <p style={{ fontSize: '18px', lineHeight: '1.8', color: 'var(--text-muted)' }}>
                  {sejarahP3}
                </p>
              )}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              {/* Rounded Image with Offset Background */}
              <div style={{
                position: 'relative',
                width: '85%',
                margin: '0 auto',
              }}>

                {/* Image Wrapper */}
                <div style={{
                  position: 'relative',
                  width: '70%',
                  margin: '0 auto',
                }}>

                  {/* Offset background */}
                  <div style={{
                    position: 'absolute',
                    top: '18px',
                    left: '18px',
                    width: '100%',
                    height: '100%',
                    borderRadius: '70px 15px 70px 15px',
                    background: 'linear-gradient(135deg, #047857, #10B981)',
                    opacity: 0.35,
                    zIndex: 0,
                  }} />

                  {/* Main image */}
                  <img
                    src={sejarahImage}
                    alt="Sejarah Organisasi"
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      width: '100%',
                      display: 'block',
                      borderRadius: '70px 15px 70px 15px',
                      boxShadow: '0 20px 50px rgba(4, 120, 87, 0.25)',
                      objectFit: 'cover',
                    }}
                  />

                </div>
              </div>

            </motion.div>
          </div>
        </div>
      </section>

      <section style={{ background: 'var(--bg-main)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <h2 className="section-title">Visi &amp; Misi</h2>
            <p className="section-subtitle">Kompas yang memandu setiap pergerakan dan keputusan kami.</p>
          </div>

          <div className="features-grid">
            <motion.div
              className="feature-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="feature-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#fff' }}>
                <FiEye />
              </div>
              <h3>Visi</h3>
              <p style={{ fontSize: '16px' }}>
                {visi}
              </p>
            </motion.div>

            <motion.div
              className="feature-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, delay: 0.2 }}
              style={{ gridColumn: 'span 2' }}
            >
              <div className="feature-icon" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                <FiTarget />
              </div>
              <h3>Misi</h3>
              <ul style={{ textAlign: 'left', marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <li style={{ display: 'flex', gap: '12px' }}>
                  <FiCheckCircle style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '4px' }} />
                  <span style={{ color: '#fff' }}>{misi1}</span>
                </li>
                <li style={{ display: 'flex', gap: '12px' }}>
                  <FiCheckCircle style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '4px' }} />
                  <span style={{ color: '#fff' }}>{misi2}</span>
                </li>
                <li style={{ display: 'flex', gap: '12px' }}>
                  <FiCheckCircle style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '4px' }} />
                  <span style={{ color: '#fff' }}>{misi3}</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Jelajahi Lebih Lanjut */}
      <section style={{ background: '#fff', padding: '60px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <h2 className="section-title">Jelajahi Lebih Lanjut</h2>
            <p className="section-subtitle">Kenali lebih dalam tentang susunan dan struktur organisasi kami.</p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Link
                href="/tentang/struktur-organisasi"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  background: 'linear-gradient(135deg, #047857, #10B981)',
                  color: '#fff',
                  borderRadius: '16px',
                  padding: '24px 36px',
                  fontWeight: '700',
                  fontSize: '18px',
                  boxShadow: '0 8px 24px rgba(16,185,129,0.35)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(16,185,129,0.45)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(16,185,129,0.35)'; }}
              >
                <span style={{ fontSize: '32px' }}>🏛️</span>
                <div>
                  <div>Struktur Organisasi</div>
                  <div style={{ fontSize: '14px', fontWeight: '400', opacity: 0.85 }}>Dewan Pengurus, Pembina, Penasehat &amp; Pertimbangan</div>
                </div>
                <FiArrowRight style={{ fontSize: '24px', flexShrink: 0 }} />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
