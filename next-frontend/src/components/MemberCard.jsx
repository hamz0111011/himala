'use client';
import { useRef, useState } from 'react';

/**
 * MemberCard — Kartu Tanda Anggota visual + tombol unduh PDF
 * Props:
 *  - profile: object data anggota dari /api/members/me
 *  - orgName: string nama organisasi (dari settings)
 *  - orgTagline: string tagline organisasi
 */
export default function MemberCard({ profile, orgName = 'Organisasi', orgTagline = '' }) {
  const cardRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  async function handleDownloadPDF() {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      // Import dinamis agar tidak break SSR
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).default;

      const canvas = await html2canvas(cardRef.current, {
        scale: 3,          // kualitas tinggi
        useCORS: true,     // untuk gambar dari domain lain
        backgroundColor: null,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');

      // Ukuran kartu: 85.6mm × 54mm (standar kartu ID ISO 7810)
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [85.6, 54],
      });

      pdf.addImage(imgData, 'PNG', 0, 0, 85.6, 54);
      pdf.save(`KTA-${profile.full_name.replace(/\s+/g, '-')}.pdf`);
    } catch (err) {
      console.error('Gagal generate PDF:', err);
      alert('Gagal mengunduh kartu. Silakan coba lagi.');
    } finally {
      setDownloading(false);
    }
  }

  // Format ID anggota dari angka ID + padding
  const memberId = String(profile.id).padStart(6, '0');
  const memberIdDisplay = `${new Date().getFullYear()}-${memberId}`;

  return (
    <div>
      {/* ===== KARTU VISUAL ===== */}
      <div
        ref={cardRef}
        style={{
          width: '342px',          // 85.6mm × 4px/mm ≈ 342px
          height: '216px',         // 54mm × 4px/mm ≈ 216px
          borderRadius: '12px',
          overflow: 'hidden',
          position: 'relative',
          background: 'linear-gradient(135deg, #047857 0%, #10B981 60%, #34d399 100%)',
          fontFamily: "'Outfit', 'Segoe UI', sans-serif",
          boxShadow: '0 20px 40px rgba(4,120,87,0.4)',
          flexShrink: 0,
        }}
      >
        {/* Dekorasi lingkaran latar */}
        <div style={{
          position: 'absolute', top: '-40px', right: '-40px',
          width: '160px', height: '160px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.08)',
        }} />
        <div style={{
          position: 'absolute', bottom: '-30px', left: '60px',
          width: '120px', height: '120px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.05)',
        }} />

        {/* ── HEADER ── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '10px 14px 8px',
          borderBottom: '1px solid rgba(255,255,255,0.2)',
        }}>
          {/* Logo / inisial org */}
          <div style={{
            width: '28px', height: '28px', borderRadius: '50%',
            overflow: 'hidden', flexShrink: 0,
            background: 'rgba(255,255,255,0.2)',
          }}>
            <img src="/himala.png" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              color: '#fff', fontSize: '11px', fontWeight: '800', letterSpacing: '0.5px', lineHeight: 1.2,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              HIMALA
            </div>
            <div style={{
              color: 'rgba(255,255,255,0.9)', fontSize: '7.5px', letterSpacing: '0.3px', lineHeight: 1.2,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              Himpunan Mahasiswa Langkat
            </div>
          </div>
          <div style={{
            background: 'rgba(255,255,255,0.2)',
            borderRadius: '4px',
            padding: '2px 7px',
            fontSize: '7px',
            color: '#fff',
            fontWeight: '700',
            letterSpacing: '1px',
            textTransform: 'uppercase',
          }}>
            KARTU ANGGOTA
          </div>
        </div>

        {/* ── BODY ── */}
        <div style={{ display: 'flex', gap: '12px', padding: '10px 14px', alignItems: 'flex-start' }}>

          {/* Foto profil */}
          <div style={{
            width: '70px', height: '80px', borderRadius: '8px', overflow: 'hidden',
            border: '2px solid rgba(255,255,255,0.5)',
            background: 'rgba(255,255,255,0.15)',
            flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {profile.photo_url ? (
              /* crossOrigin penting agar html2canvas bisa render gambar */
              <img
                src={profile.photo_url}
                alt={profile.full_name}
                crossOrigin="anonymous"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            ) : (
              <span style={{ fontSize: '32px', fontWeight: '800', color: '#fff' }}>
                {profile.full_name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          {/* Info anggota */}
          <div style={{ flex: 1, color: '#fff' }}>
            <div style={{ fontSize: '14px', fontWeight: '800', lineHeight: 1.3, marginBottom: '3px', textShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>
              {profile.full_name}
            </div>
            <div style={{ fontSize: '9px', fontWeight: '600', color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '8px' }}>
              {profile.job_title || 'Anggota'}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {profile.region && (
                <div style={{ fontSize: '8px', color: 'rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>📍</span> {profile.region}
                </div>
              )}
              {profile.campus && (
                <div style={{ fontSize: '8px', color: 'rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>🎓</span> {profile.campus}
                </div>
              )}
              {profile.period_year && (
                <div style={{ fontSize: '8px', color: 'rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>📅</span> Periode {profile.period_year}
                </div>
              )}
              <div style={{ fontSize: '8px', color: 'rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>✉️</span> {profile.email}
              </div>
            </div>
          </div>
        </div>

        {/* ── FOOTER ── */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: 'rgba(0,0,0,0.2)',
          padding: '5px 14px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div style={{ fontSize: '8px', color: 'rgba(255,255,255,0.7)' }}>
            No. Anggota: <span style={{ fontWeight: '700', color: '#fff' }}>{memberIdDisplay}</span>
          </div>
          <div style={{
            fontSize: '7px',
            color: 'rgba(255,255,255,0.6)',
            display: 'flex', alignItems: 'center', gap: '4px',
          }}>
            <span style={{
              display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%',
              background: profile.status === 'aktif' ? '#4ade80' : '#f87171',
            }} />
            {profile.status === 'aktif' ? 'AKTIF' : profile.status.toUpperCase()}
          </div>
        </div>
      </div>

      {/* ===== TOMBOL UNDUH ===== */}
      <button
        onClick={handleDownloadPDF}
        disabled={downloading}
        style={{
          marginTop: '16px',
          width: '342px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          padding: '11px 0',
          borderRadius: '10px',
          background: downloading ? '#9ca3af' : 'linear-gradient(135deg, #047857, #10B981)',
          color: '#fff',
          border: 'none',
          fontWeight: '700',
          fontSize: '14px',
          cursor: downloading ? 'not-allowed' : 'pointer',
          boxShadow: downloading ? 'none' : '0 4px 14px rgba(16,185,129,0.4)',
          transition: 'all 0.2s',
          fontFamily: "'Outfit', 'Segoe UI', sans-serif",
        }}
      >
        {downloading ? (
          <>
            <span style={{
              width: '16px', height: '16px',
              border: '2px solid rgba(255,255,255,0.4)',
              borderTopColor: '#fff',
              borderRadius: '50%',
              display: 'inline-block',
              animation: 'spin 0.7s linear infinite',
            }} />
            Membuat PDF...
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Unduh Kartu (PDF)
          </>
        )}
      </button>

      <p style={{ marginTop: '8px', fontSize: '11px', color: '#9ca3af', textAlign: 'center', width: '342px' }}>
        Format kartu ID standar • Ukuran 85.6 × 54 mm
      </p>
    </div>
  );
}
