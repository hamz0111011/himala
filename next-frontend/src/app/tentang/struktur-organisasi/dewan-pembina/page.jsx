'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { FiChevronRight, FiUser } from 'react-icons/fi';

const ACCENT = '#10B981';
const DARK_BG = 'linear-gradient(160deg, #00c980 0%, #008670 50%, #01866c 100%)';
const ORB_COLOR = 'rgba(16,185,129,0.12)';


const JABATAN_LIST = [
  { jabatan: 'Ketua Dewan Pembina', key: 'Ketua Dewan Pembina' },
  { jabatan: 'Wakil Ketua Dewan Pembina', key: 'Wakil Ketua Dewan Pembina' },
  { jabatan: 'Sekretaris', key: 'Sekretaris Dewan Pembina' },
  { jabatan: 'Anggota', key: 'Anggota Dewan Pembina' },
  { jabatan: 'Anggota', key: 'Anggota Pembina 2' },
  { jabatan: 'Anggota', key: 'Anggota Pembina 3' },
];

const TUGAS = [
  'Memberikan pembinaan dan arahan umum kepada Dewan Pengurus',
  'Mengawasi pelaksanaan program kerja organisasi',
  'Mengesahkan keputusan-keputusan strategis organisasi',
  'Memberikan rekomendasi atas kebijakan yang berdampak besar',
];

function findMember(orgData, key) {
  if (!orgData?.length) return null;
  return orgData.find(
    (d) => (d.job_title || '').toLowerCase().trim() === key.toLowerCase().trim()
  ) || null;
}

function PersonCard({ jabatan, member, accent, index = 0 }) {
  const nama = member?.full_name || null;
  const photo = member?.photo_url || null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.03, borderColor: `${accent}50`, backgroundColor: 'rgba(255,255,255,0.05)' }}
      style={{
        background: 'rgba(255,255,255,0.03)',
        borderRadius: '20px',
        border: '1px solid rgba(255,255,255,0.07)',
        padding: '32px 20px 28px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: '18px',
        transition: 'border-color 0.25s, background 0.25s',
        cursor: 'default',
      }}
    >
      {photo ? (
        <img
          src={photo}
          alt={nama}
          style={{
            width: 130, height: 173,
            borderRadius: '14px',
            objectFit: 'cover',
            objectPosition: 'top',
            border: `2px solid ${accent}40`,
            boxShadow: `0 10px 32px rgba(0,0,0,0.45), 0 0 0 5px ${accent}12`,
          }}
        />
      ) : (
        <div style={{
          width: 130, height: 173,
          borderRadius: '14px',
          background: `linear-gradient(135deg, ${accent}18, ${accent}08)`,
          border: `2px dashed ${accent}30`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          color: accent,
        }}>
          {nama
            ? <span style={{ fontSize: 40, fontWeight: 800 }}>{nama.charAt(0).toUpperCase()}</span>
            : <FiUser size={36} />}
          <span style={{ fontSize: 9, fontWeight: 700, opacity: 0.5, textTransform: 'uppercase', letterSpacing: 1 }}>No Photo</span>
        </div>
      )}

      <div style={{ width: '100%' }}>
        <div style={{
          display: 'inline-block',
          fontSize: '10px', fontWeight: 800,
          color: accent,
          textTransform: 'uppercase', letterSpacing: '1px',
          background: `${accent}18`,
          border: `1px solid ${accent}30`,
          borderRadius: '6px', padding: '3px 8px',
          marginBottom: '8px',
        }}>
          {jabatan}
        </div>
        <div style={{
          fontSize: '15px', fontWeight: 700,
          color: nama ? '#fff' : 'rgba(255,255,255,0.25)',
          lineHeight: 1.4,
        }}>
          {nama || '— Belum diisi —'}
        </div>
      </div>
    </motion.div>
  );
}

export default function DewanPembina() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/organization')
      .then((r) => r.json())
      .then((d) => setMembers(Array.isArray(d) ? d : []))
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        .dpembina-page { font-family: 'Inter', sans-serif; }
        .dpembina-back {
          display: inline-flex; align-items: center; gap: 8px;
          color: ${ACCENT}; font-weight: 700; font-size: 14px;
          border: 1px solid ${ACCENT}30; border-radius: 12px;
          padding: 11px 22px; background: ${ACCENT}08;
          text-decoration: none; transition: background 0.2s, border-color 0.2s;
        }
        .dpembina-back:hover { background: ${ACCENT}15; border-color: ${ACCENT}50; }
        .dpembina-hero-pattern {
          position: absolute;
          inset: 0;
          background-color: #FFD700;
          -webkit-mask-image: url('/pattern2.svg');
          -webkit-mask-size: 90% auto;
          -webkit-mask-repeat: no-repeat;
          -webkit-mask-position: 90% 65%;
          mask-image: url('/pattern2.svg');
          mask-size: 90% auto;
          mask-repeat: no-repeat;
          mask-position: 90% 65%;
          opacity: 0.35;
          pointer-events: none;
          user-select: none;
        }
      `}</style>

      <div className="dpembina-page">
        {/* ── HERO ── */}
        <section style={{
          position: 'relative', overflow: 'hidden',
          background: DARK_BG,
          paddingTop: '130px', paddingBottom: '80px',
        }}>
          <div className="dpembina-hero-pattern" aria-hidden="true" />
          <div style={{ position: 'absolute', top: '-150px', right: '-100px', width: '550px', height: '550px', borderRadius: '50%', background: `radial-gradient(circle, ${ORB_COLOR} 0%, transparent 70%)`, pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: '-100px', left: '-80px', width: '400px', height: '400px', borderRadius: '50%', background: `radial-gradient(circle, ${ORB_COLOR} 0%, transparent 70%)`, pointerEvents: 'none' }} />

          <div className="container" style={{ position: 'relative', zIndex: 2 }}>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
              {/* Breadcrumb */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'rgba(255,255,255,0.35)', marginBottom: '28px', flexWrap: 'wrap' }}>
                <Link href="/tentang" style={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600, textDecoration: 'none' }}>Tentang Kami</Link>
                <FiChevronRight size={13} />
                <Link href="/tentang/struktur-organisasi" style={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600, textDecoration: 'none' }}>Struktur Organisasi</Link>
                <FiChevronRight size={13} />
                <span style={{ color: '#fff', fontWeight: 700 }}>Dewan Pembina</span>
              </div>

              {/* Badge */}


              <h1 style={{
                fontSize: 'clamp(32px,5vw,56px)', fontWeight: 900, color: '#fff',
                letterSpacing: '-1.5px', lineHeight: 1.1, margin: '0 0 14px',
              }}>
                Susunan{' '}
                <span style={{
                  background: `linear-gradient(90deg, ${ACCENT}, #34d399)`,
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                }}>
                  Dewan Pembina
                </span>
              </h1>
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.50)', maxWidth: '500px', lineHeight: 1.7, margin: 0 }}>
                Memberikan pembinaan, arahan strategis, dan pengawasan terhadap jalannya organisasi.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ── BODY ── */}
        <section style={{ background: '#025245', padding: '60px 0 100px' }}>
          <div className="container" style={{ maxWidth: '900px' }}>

            {/* Tugas & Fungsi */}
            <motion.div
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              style={{
                background: `${ACCENT}08`, border: `1px solid ${ACCENT}20`,
                borderRadius: '16px', padding: '24px 28px', marginBottom: '44px',
              }}
            >
              <h3 style={{ color: ACCENT, fontWeight: 800, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '14px' }}>
                Tugas &amp; Fungsi
              </h3>
              <ul style={{ color: 'rgba(255,255,255,0.55)', fontSize: '14px', lineHeight: 2, paddingLeft: '18px', margin: 0 }}>
                {TUGAS.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </motion.div>

            {/* Loading */}
            {loading && (
              <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.3)', fontSize: '14px' }}>
                Memuat data anggota...
              </div>
            )}

            {/* Sub header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
              <div style={{ height: 2, width: 24, borderRadius: 2, background: `linear-gradient(90deg, ${ACCENT}, transparent)` }} />
              <span style={{ fontSize: '11px', fontWeight: 800, color: ACCENT, textTransform: 'uppercase', letterSpacing: '2px' }}>Susunan Anggota</span>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.05)' }} />
            </div>

            {/* Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
              {JABATAN_LIST.map((j, i) => (
                <PersonCard key={i} jabatan={j.jabatan} member={findMember(members, j.key)} accent={ACCENT} index={i} />
              ))}
            </div>

            {/* Info */}

            {/* Back */}
            <div style={{ marginTop: '36px', textAlign: 'center' }}>
              <Link href="/tentang/struktur-organisasi" className="dpembina-back">
                ← Kembali ke Struktur Organisasi
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
