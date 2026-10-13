'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { FiChevronRight, FiChevronDown, FiUser } from 'react-icons/fi';

// ──────────────────────────────────────────────────────────────
// DATA JABATAN
// ──────────────────────────────────────────────────────────────
const PIMPINAN_INTI = [
  { jabatan: 'Ketua Umum', matchKeys: ['ketua umum'] },
  { jabatan: 'Sekretaris Jendral', matchKeys: ['sekretaris jendral', 'sekjend'] },
  { jabatan: 'Bendahara Umum', matchKeys: ['bendahara umum'] },
  { jabatan: 'Ketua Harian', matchKeys: ['ketua harian'] },
];

const WAKIL_KETUA = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI',
].map((n) => ({
  jabatan: `Wakil Ketua ${n}`,
  matchKeys: [`wakil ketua ${n.toLowerCase()}`, `waka ${n.toLowerCase()}`],
}));

const SEKRETARIAT = [
  { jabatan: 'Wakil Sekretaris I', matchKeys: ['wakil sekretaris i', 'wakil sekretaris 1'] },
  { jabatan: 'Wakil Sekretaris II', matchKeys: ['wakil sekretaris ii', 'wakil sekretaris 2'] },
  { jabatan: 'Wakil Bendahara', matchKeys: ['wakil bendahara'] },
];

const DEPARTEMEN = [
  { nama: 'Pendidikan', matchKey: 'ketua departemen pendidikan' },
  { nama: 'Olahraga dan Kesenian', matchKey: 'ketua departemen olahraga dan kesenian' },
  { nama: 'Ketenagakerjaan', matchKey: 'ketua departemen ketenagakerjaan' },
  { nama: 'Kesehatan', matchKey: 'ketua departemen kesehatan' },
  { nama: 'Lingkungan Hidup', matchKey: 'ketua departemen lingkungan hidup' },
  { nama: 'Sumber Daya Manusia', matchKey: 'ketua departemen sumber daya manusia' },
  { nama: 'Koperasi, UMKM dan Ekonomi Kreatif', matchKey: 'ketua departemen koperasi' },
  { nama: 'Pariwisata dan Kebudayaan', matchKey: 'ketua departemen pariwisata dan kebudayaan' },
  { nama: 'Agama', matchKey: 'ketua departemen agama' },
  { nama: 'Sosial dan Pengabdian Masyarakat', matchKey: 'ketua departemen sosial dan pengabdian' },
  { nama: 'Kaderisasi dan Organisasi', matchKey: 'ketua departemen kaderisasi' },
  { nama: 'Pengembangan Komisariat dan Cabang', matchKey: 'ketua departemen pengembangan komisariat' },
  { nama: 'Pertanian dan Ketahanan Pangan', matchKey: 'ketua departemen pertanian dan ketahanan' },
  { nama: 'Kelautan dan Perikanan', matchKey: 'ketua departemen kelautan dan perikanan' },
  { nama: 'Kebijakan Publik dan Politik', matchKey: 'ketua departemen kebijakan publik' },
  { nama: 'Hukum dan Pendampingan Masyarakat', matchKey: 'ketua departemen hukum dan pendampingan' },
  { nama: 'Media Informasi dan Komunikasi', matchKey: 'ketua departemen media informasi' },
  { nama: 'Digitalisasi', matchKey: 'ketua departemen digitalisasi' },
  { nama: 'Pemberdayaan Perempuan', matchKey: 'ketua departemen pemberdayaan perempuan' },
  { nama: 'Perlindungan Perempuan dan Anak', matchKey: 'ketua departemen perlindungan perempuan dan anak' },
];

function findMember(members, matchKeys) {
  if (!members?.length) return null;
  const keys = Array.isArray(matchKeys) ? matchKeys : [matchKeys];
  return members.find((m) =>
    keys.some((k) => (m.job_title || '').toLowerCase().includes(k.toLowerCase()))
  ) || null;
}

// ──────────────────────────────────────────────────────────────
// PERSON CARD
// ──────────────────────────────────────────────────────────────
function PersonCard({ jabatan, member, accent = '#10B981', index = 0, size = 'normal' }) {
  const nama = member?.full_name || null;
  const photo = member?.photo_url || null;
  const isLarge = size === 'large';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      style={{
        background: 'rgba(255,255,255,0.03)',
        borderRadius: isLarge ? '20px' : '16px',
        border: '1px solid rgba(255,255,255,0.07)',
        padding: isLarge ? '28px 20px 24px' : '20px 16px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: '14px',
        transition: 'border-color 0.25s, background 0.25s, transform 0.25s',
        cursor: 'default',
      }}
      whileHover={{
        scale: 1.02,
        borderColor: `${accent}50`,
        backgroundColor: 'rgba(255,255,255,0.05)',
      }}
    >
      {/* Foto */}
      {photo ? (
        <img
          src={photo}
          alt={nama}
          style={{
            width: isLarge ? 150 : 120,
            height: isLarge ? 200 : 160,
            borderRadius: '14px',
            objectFit: 'cover',
            objectPosition: 'top',
            border: `2px solid ${accent}40`,
            boxShadow: `0 8px 24px rgba(0,0,0,0.4), 0 0 0 4px ${accent}12`,
          }}
        />
      ) : (
        <div style={{
          width: isLarge ? 150 : 120,
          height: isLarge ? 200 : 160,
          borderRadius: '14px',
          background: `linear-gradient(135deg, ${accent}18, ${accent}08)`,
          border: `2px dashed ${accent}30`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          color: accent,
          boxShadow: `0 4px 16px rgba(0,0,0,0.3)`,
        }}>
          {nama ? (
            <span style={{ fontSize: isLarge ? 40 : 32, fontWeight: 800 }}>
              {nama.charAt(0).toUpperCase()}
            </span>
          ) : (
            <FiUser size={isLarge ? 36 : 28} />
          )}
          <span style={{ fontSize: 9, fontWeight: 700, opacity: 0.5, textTransform: 'uppercase', letterSpacing: 1 }}>
            No Photo
          </span>
        </div>
      )}

      {/* Info */}
      <div style={{ width: '100%' }}>
        {/* Jabatan badge */}
        <div style={{
          display: 'inline-block',
          fontSize: '10px',
          fontWeight: 800,
          color: accent,
          textTransform: 'uppercase',
          letterSpacing: '1px',
          background: `${accent}18`,
          border: `1px solid ${accent}30`,
          borderRadius: '6px',
          padding: '3px 8px',
          marginBottom: '8px',
        }}>
          {jabatan}
        </div>
        <div style={{
          fontSize: isLarge ? '15px' : '13px',
          fontWeight: 700,
          color: nama ? '#fff' : 'rgba(255,255,255,0.25)',
          lineHeight: 1.4,
        }}>
          {nama || '— Belum diisi —'}
        </div>
      </div>
    </motion.div>
  );
}

// ──────────────────────────────────────────────────────────────
// DEPT CARD (accordion)
// ──────────────────────────────────────────────────────────────
function DeptCard({ dept, members, index = 0 }) {
  const [open, setOpen] = useState(false);
  const ketua = findMember(members, [`ketua departemen ${dept.matchKey}`, dept.matchKey]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.04, duration: 0.45 }}
      onClick={() => setOpen(!open)}
      style={{
        background: open ? 'rgba(16,185,129,0.06)' : 'rgba(255,255,255,0.025)',
        borderRadius: '14px',
        border: `1px solid ${open ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.07)'}`,
        cursor: 'pointer',
        overflow: 'hidden',
        transition: 'all 0.25s ease',
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px' }}>
        {/* Mini photo */}
        {ketua?.photo_url ? (
          <img
            src={ketua.photo_url}
            alt={ketua.full_name}
            style={{ width: 40, height: 53, borderRadius: '7px', objectFit: 'cover', objectPosition: 'top', flexShrink: 0, border: '1px solid rgba(16,185,129,0.3)' }}
          />
        ) : (
          <div style={{
            width: 40, height: 53, borderRadius: '7px',
            background: 'rgba(16,185,129,0.12)',
            border: '1px dashed rgba(16,185,129,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, color: '#10B981', flexShrink: 0,
          }}>
            {ketua ? ketua.full_name.charAt(0).toUpperCase() : <FiUser size={16} />}
          </div>
        )}

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '10px', color: '#10B981', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '3px' }}>
            Departemen
          </div>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {dept.nama}
          </div>
        </div>

        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          style={{ color: '#10B981', flexShrink: 0 }}
        >
          <FiChevronDown size={18} />
        </motion.span>
      </div>

      {/* Expanded detail */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ padding: '0 16px 16px', borderTop: '1px solid rgba(16,185,129,0.12)', paddingTop: '14px', marginTop: 0 }}>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>
                Ketua Departemen
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {ketua?.photo_url ? (
                  <img
                    src={ketua.photo_url}
                    alt={ketua.full_name}
                    style={{ width: 52, height: 69, borderRadius: '8px', objectFit: 'cover', objectPosition: 'top', border: '1px solid rgba(16,185,129,0.3)' }}
                  />
                ) : (
                  <div style={{
                    width: 52, height: 69, borderRadius: '8px',
                    background: 'rgba(16,185,129,0.1)', border: '1px dashed rgba(16,185,129,0.25)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 22, color: '#10B981',
                  }}>
                    {ketua ? ketua.full_name.charAt(0).toUpperCase() : <FiUser size={20} />}
                  </div>
                )}
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: ketua ? '#fff' : 'rgba(255,255,255,0.3)' }}>
                    {ketua?.full_name || '— Belum diisi —'}
                  </div>
                  {ketua?.full_name && (
                    <div style={{ fontSize: '11px', color: '#10B981', marginTop: 4, fontWeight: 600 }}>
                      Ketua Dep. {dept.nama}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ──────────────────────────────────────────────────────────────
// SUB HEADER
// ──────────────────────────────────────────────────────────────
function SubHeader({ label, count }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
      marginTop: '52px',
      marginBottom: '20px',
    }}>
      <div style={{
        height: 2,
        width: 28,
        borderRadius: 2,
        background: 'linear-gradient(90deg, #10B981, transparent)',
        flexShrink: 0,
      }} />
      <span style={{
        fontSize: '11px',
        fontWeight: 800,
        color: '#10B981',
        textTransform: 'uppercase',
        letterSpacing: '2px',
        whiteSpace: 'nowrap',
      }}>
        {label}
      </span>
      {count !== undefined && (
        <span style={{
          fontSize: '10px',
          fontWeight: 700,
          color: 'rgba(255,255,255,0.25)',
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.08)',
          padding: '2px 8px',
          borderRadius: '999px',
        }}>
          {count} jabatan
        </span>
      )}
      <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.05)' }} />
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
// HALAMAN UTAMA
// ──────────────────────────────────────────────────────────────
export default function DewanPengurus() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/organization')
      .then((r) => r.json())
      .then((data) => setMembers(Array.isArray(data) ? data : []))
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        .dp-page { font-family: 'Inter', sans-serif; }

        /* ── Hero ── */
        .dp-hero {
          position: relative;
          overflow: hidden;
          background: linear-gradient(160deg, #00c980 0%, #008670 50%, #01866c 100%);
          padding-top: 130px;
          padding-bottom: 80px;
        }
        .dp-hero-pattern {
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
        .dp-hero-orb {
          position: absolute; top: -150px; right: -100px;
          width: 600px; height: 600px; border-radius: 50%;
          background: radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%);
          pointer-events: none;
          z-index: 2;
        }
        .dp-breadcrumb {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: rgba(255,255,255,0.35);
          margin-bottom: 28px;
          flex-wrap: wrap;
        }
        .dp-breadcrumb a {
          color: rgba(255,255,255,0.6);
          font-weight: 600;
          text-decoration: none;
          transition: color 0.2s;
        }
        .dp-breadcrumb a:hover { color: #10B981; }
        .dp-breadcrumb span { color: #fff; font-weight: 700; }

        .dp-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 16px;
          border: 1px solid rgba(16,185,129,0.3);
          border-radius: 999px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #10B981;
          background: rgba(16,185,129,0.07);
          margin-bottom: 20px;
        }
        .dp-hero h1 {
          font-size: clamp(32px, 5vw, 56px);
          font-weight: 900;
          color: #fff;
          letter-spacing: -1.5px;
          line-height: 1.1;
          margin: 0 0 14px;
        }
        .dp-hero h1 span {
          background: linear-gradient(90deg, #10B981, #34d399);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .dp-hero p {
          font-size: 16px;
          color: rgba(255,255,255,0.50);
          max-width: 500px;
          line-height: 1.7;
          margin: 0;
        }

        /* ── Body section ── */
        .dp-body {
          background: #025245;
          padding: 60px 0 100px;
        }

        /* Loading */
        .dp-loading {
          text-align: center;
          padding: 60px 20px;
          color: rgba(255,255,255,0.3);
          font-size: 14px;
        }
        .dp-loading-dot {
          display: inline-block;
          width: 8px; height: 8px;
          border-radius: 50%;
          background: #10B981;
          margin: 0 3px;
          animation: dpBounce 1.2s infinite ease-in-out;
        }
        .dp-loading-dot:nth-child(2) { animation-delay: 0.2s; }
        .dp-loading-dot:nth-child(3) { animation-delay: 0.4s; }
        @keyframes dpBounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }

        /* Back button */
        .dp-back-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #10B981;
          font-weight: 700;
          font-size: 14px;
          border: 1px solid rgba(16,185,129,0.3);
          border-radius: 12px;
          padding: 11px 22px;
          background: rgba(16,185,129,0.06);
          text-decoration: none;
          transition: background 0.2s, border-color 0.2s;
        }
        .dp-back-btn:hover {
          background: rgba(16,185,129,0.12);
          border-color: rgba(16,185,129,0.5);
        }

        /* Info bar */
        .dp-info-bar {
          margin-top: 48px;
          padding: 20px 24px;
          border-radius: 14px;
          background: rgba(245,158,11,0.05);
          border: 1px solid rgba(245,158,11,0.15);
          font-size: 13px;
          color: rgba(255,255,255,0.45);
          line-height: 1.65;
        }
        .dp-info-bar strong { color: rgba(255,200,80,0.8); }
      `}</style>

      <div className="dp-page">
        {/* ── HERO ── */}
        <section className="dp-hero">
          <div className="dp-hero-pattern" aria-hidden="true" />
          <div className="dp-hero-orb" />
          <div className="container" style={{ position: 'relative', zIndex: 3 }}>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
              {/* Breadcrumb */}
              <div className="dp-breadcrumb">
                <Link href="/tentang">Tentang Kami</Link>
                <FiChevronRight size={13} />
                <Link href="/tentang/struktur-organisasi">Struktur Organisasi</Link>
                <FiChevronRight size={13} />
                <span>Dewan Pengurus</span>
              </div>


              <h1>
                Susunan <span>Pengurus</span><br />Organisasi
              </h1>
              <p>Pengurus harian yang menjalankan roda organisasi sehari-hari.</p>
            </motion.div>
          </div>
        </section>

        {/* ── BODY ── */}
        <section className="dp-body">
          <div className="container" style={{ maxWidth: '1060px' }}>

            {/* Loading state */}
            {loading && (
              <div className="dp-loading">
                <div style={{ marginBottom: 12 }}>
                  <span className="dp-loading-dot" />
                  <span className="dp-loading-dot" />
                  <span className="dp-loading-dot" />
                </div>
                Memuat data anggota...
              </div>
            )}

            {/* PIMPINAN INTI */}
            <SubHeader label="Pimpinan Inti" count={PIMPINAN_INTI.length} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
              {PIMPINAN_INTI.map((p, i) => (
                <PersonCard key={i} jabatan={p.jabatan} member={findMember(members, p.matchKeys)} accent="#10B981" index={i} size="large" />
              ))}
            </div>

            {/* WAKIL KETUA */}
            <SubHeader label="Wakil Ketua" count={WAKIL_KETUA.length} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '16px' }}>
              {WAKIL_KETUA.map((p, i) => (
                <PersonCard key={i} jabatan={p.jabatan} member={findMember(members, p.matchKeys)} accent="#34d399" index={i} />
              ))}
            </div>

            {/* SEKRETARIAT */}
            <SubHeader label="Sekretariat & Bendahara" count={SEKRETARIAT.length} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
              {SEKRETARIAT.map((p, i) => (
                <PersonCard key={i} jabatan={p.jabatan} member={findMember(members, p.matchKeys)} accent="#6ee7b7" index={i} />
              ))}
            </div>

            {/* DEPARTEMEN */}
            <SubHeader label="Departemen" count={DEPARTEMEN.length} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '10px' }}>
              {DEPARTEMEN.map((dept, i) => (
                <DeptCard key={i} dept={dept} members={members} index={i} />
              ))}
            </div>

            {/* Info */}

            {/* Back */}
            <div style={{ marginTop: '36px', textAlign: 'center' }}>
              <Link href="/tentang/struktur-organisasi" className="dp-back-btn">
                ← Kembali ke Struktur Organisasi
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
