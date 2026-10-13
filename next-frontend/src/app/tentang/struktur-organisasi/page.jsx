'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { FiArrowUpRight, FiChevronRight } from 'react-icons/fi';

const DEWAN_CARDS = [
  {
    href: '/tentang/struktur-organisasi/dewan-pengurus',
    icon: '⚙️',
    number: '01',
    title: 'Dewan Pengurus',
    desc: 'Pengurus harian yang menjalankan roda organisasi: Ketua Umum, Wakil Ketua I–XI, Sekretariat, Bendahara, dan Departemen.',
    accent: '#8effd9cc',
    accentDark: '#047857',
    bg: '#008670',
    glow: 'rgba(16,185,129,0.25)',
  },
  {
    href: '/tentang/struktur-organisasi/dewan-pembina',
    icon: '🎓',
    number: '02',
    title: 'Dewan Pembina',
    desc: 'Memberikan pembinaan, arahan strategis, dan pengawasan terhadap jalannya organisasi secara menyeluruh.',
    accent: '#8effd9cc',
    accentDark: '#047857',
    bg: '#008670',
    glow: 'rgba(96,165,250,0.25)',
  },
  {
    href: '/tentang/struktur-organisasi/dewan-penasehat',
    icon: '💡',
    number: '03',
    title: 'Dewan Penasehat',
    desc: 'Memberikan saran, pertimbangan, dan nasihat kepada pengurus dalam setiap pengambilan keputusan penting.',
    accent: '#8effd9cc',
    accentDark: '#047857',
    bg: '#008670',
    glow: 'rgba(167,139,250,0.25)',
  },
  {
    href: '/tentang/struktur-organisasi/dewan-pertimbangan',
    icon: '⚖️',
    number: '04',
    title: 'Dewan Pertimbangan',
    desc: 'Memberikan pertimbangan atas kebijakan dan keputusan penting yang diambil oleh pengurus organisasi.',
    accent: '#8effd9cc',
    accentDark: '#047857',
    bg: '#008670',
    glow: 'rgba(251,191,36,0.25)',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export default function StrukturOrganisasiIndex() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        .so-page { font-family: 'Inter', sans-serif; }

        /* ── Hero ── */
        .so-hero {
          position: relative;
          overflow: hidden;
          background: linear-gradient(160deg, #00c980 0%, #008670 50%, #01866c 100%);
          padding-top: 130px;
          padding-bottom: 90px;
          text-align: center;
        }
        .so-hero-orb1 {
          position: absolute; top: -120px; left: 50%;
          transform: translateX(-50%);
          width: 700px; height: 700px; border-radius: 50%;
          background: radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%);
          pointer-events: none;
        }
        .so-hero-orb2 {
          position: absolute; bottom: -200px; right: -100px;
          width: 500px; height: 500px; border-radius: 50%;
          background: radial-gradient(circle, rgba(5,150,105,0.08) 0%, transparent 70%);
          pointer-events: none;
        }
        .so-hero-pattern {
          position: absolute;
          inset: 0;
          background-color: #FFD700;
          -webkit-mask-image: url('/patternarabic.svg');
          -webkit-mask-size: cover;
          -webkit-mask-repeat: no-repeat;
          -webkit-mask-position: center;
          mask-image: url('/patternarabic.svg');
          mask-size: cover;
          mask-repeat: no-repeat;
          mask-position: center;
          opacity: 0.35;
          pointer-events: none;
          user-select: none;
        }
        .so-hero-line {
          display: inline-block;
          padding: 6px 18px;
          border: 1px solid rgba(40, 235, 170, 0.35);
          border-radius: 999px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #ffffffff;
          background: rgba(16,185,129,0.07);
          margin-bottom: 24px;
        }
        .so-hero h1 {
          font-size: clamp(36px, 6vw, 64px);
          font-weight: 900;
          color: #fff;
          line-height: 1.1;
          letter-spacing: -1.5px;
          margin: 0 0 20px;
        }
        .so-hero h1 span {
          background: #ffffffff;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .so-hero p {
          font-size: 17px;
          color: rgba(255,255,255,0.55);
          max-width: 520px;
          margin: 0 auto 32px;
          line-height: 1.7;
        }
        .so-breadcrumb {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: rgba(255,255,255,0.4);
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          padding: 8px 16px;
          border-radius: 999px;
        }
        .so-breadcrumb a {
          color: rgba(255,255,255,0.6);
          font-weight: 600;
          transition: color 0.2s;
          text-decoration: none;
        }
        .so-breadcrumb a:hover { color: #10B981; }
        .so-breadcrumb span { color: #fff; font-weight: 700; }

        /* ── Divider wave ── */
        .so-divider {
          background: linear-gradient(160deg, #020c07 0%, #041a0e 100%);
          overflow: hidden;
          line-height: 0;
        }

        /* ── Grid section ── */
        .so-grid-section {
          background: #ffffffff;
          padding: 80px 0 100px;
        }
        .so-section-label {
          text-align: center;
          margin-bottom: 56px;
        }
        .so-section-label h2 {
          font-size: 18px;
          font-weight: 800;
          letter-spacing: 3px;
          text-transform: uppercase;
          color: #008670;
          margin: 0 0 12px;
        }
        .so-section-label p {
          font-size: 16px;
          color: rgba(255,255,255,0.38);
          margin: 0;
        }

        /* ── Cards grid ── */
        .so-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 24px;
        }

        /* ── Individual card ── */
        .so-card-link {
          display: block;
          text-decoration: none;
          height: 100%;
        }
        .so-card {
          position: relative;
          overflow: hidden;
          border-radius: 24px;
          border: 1px solid rgba(255,255,255,0.07);
          transition: transform 0.35s cubic-bezier(0.22,1,0.36,1), box-shadow 0.35s ease, border-color 0.35s ease;
          height: 100%;
          cursor: pointer;
        }
        .so-card:hover {
          transform: translateY(-8px);
        }
        .so-card-inner {
          padding: 36px 32px 32px;
          height: 100%;
          display: flex;
          flex-direction: column;
          position: relative;
          z-index: 2;
        }
        .so-card-glow {
          position: absolute;
          inset: 0;
          border-radius: 24px;
          opacity: 0;
          transition: opacity 0.4s ease;
          pointer-events: none;
          z-index: 1;
        }
        .so-card:hover .so-card-glow { opacity: 1; }


        .so-card-title {
          font-size: 22px;
          font-weight: 800;
          color: #fff;
          margin: 0 0 12px;
          letter-spacing: -0.3px;
          line-height: 1.2;
        }
        .so-card-desc {
          font-size: 14px;
          line-height: 1.75;
          color: rgba(255,255,255,0.45);
          flex: 1;
          margin: 0 0 28px;
        }
        .so-card-cta {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.3px;
          padding: 10px 20px;
          border-radius: 10px;
          border: 1px solid;
          transition: background 0.25s, color 0.25s;
          align-self: flex-start;
        }

        /* ── Bottom info bar ── */
        .so-info-bar {
          margin-top: 60px;
          padding: 28px 36px;
          border-radius: 20px;
          background: rgba(255,255,255,0.025);
          border: 1px solid rgba(255,255,255,0.07);
          display: flex;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
        }
        .so-info-bar-icon {
          font-size: 28px;
          flex-shrink: 0;
        }
        .so-info-bar-text {
          font-size: 14px;
          color: rgba(255,255,255,0.45);
          line-height: 1.6;
          flex: 1;
        }
        .so-info-bar-text strong { color: rgba(255,255,255,0.75); }
      `}</style>

      <div className="so-page">
        {/* ── HERO ── */}
        <section className="so-hero">
          <div className="so-hero-pattern" aria-hidden="true" />
          <div className="so-hero-orb1" />
          <div className="so-hero-orb2" />
          <div className="container" style={{ position: 'relative', zIndex: 2 }}>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="so-hero-line">Tentang Organisasi</div>
              <h1>
                Struktur <span>Organisasi</span>
              </h1>
              <p>
                Kenali susunan kepemimpinan kami — dari Dewan Pengurus hingga Dewan
                Pertimbangan — yang bersama-sama menggerakkan roda organisasi.
              </p>
              <div className="so-breadcrumb">
                <Link href="/tentang">Tentang Kami</Link>
                <FiChevronRight size={13} />
                <span>Struktur Organisasi</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── GRID KARTU ── */}
        <section className="so-grid-section">
          <div className="container">
            <div className="so-section-label">
              <motion.h2
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                Pilih Dewan
              </motion.h2>
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15 }}
              >
                Klik kartu di bawah untuk melihat susunan anggota secara lengkap
              </motion.p>
            </div>

            <motion.div
              className="so-grid"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
            >
              {DEWAN_CARDS.map((card) => (
                <motion.div key={card.number} variants={cardVariants}>
                  <Link href={card.href} className="so-card-link">
                    <div
                      className="so-card"
                      style={{
                        background: card.bg,
                        boxShadow: `0 1px 0 rgba(255,255,255,0.05) inset`,
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.boxShadow = `0 24px 60px ${card.glow}, 0 1px 0 rgba(255,255,255,0.05) inset`;
                        e.currentTarget.style.borderColor = `${card.accent}40`;
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.boxShadow = `0 1px 0 rgba(255,255,255,0.05) inset`;
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)';
                      }}
                    >
                      {/* Subtle top shimmer */}
                      <div style={{
                        position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
                        background: `linear-gradient(90deg, transparent, ${card.accent}60, transparent)`,
                        zIndex: 3,
                      }} />

                      <div className="so-card-inner">

                        <h2 className="so-card-title">{card.title}</h2>
                        <p className="so-card-desc">{card.desc}</p>
                        <div
                          className="so-card-cta"
                          style={{
                            color: card.accent,
                            borderColor: `${card.accent}40`,
                            background: `${card.accent}12`,
                          }}
                        >
                          Lihat Anggota <FiArrowUpRight size={14} />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>

            {/* Info bar */}

          </div>
        </section>
      </div>
    </>
  );
}
