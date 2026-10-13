'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiMapPin, FiMail, FiPhone, FiInstagram, FiTwitter, FiFacebook } from 'react-icons/fi';
import api from '@/api/axios';

export default function Contact() {
  const [s, setS] = useState({});

  useEffect(() => {
    api.get('/settings')
      .then(res => setS(res.data))
      .catch(() => setS({}));
  }, []);

  const alamat = s.kontak_alamat || 'Gedung Pergerakan Mahasiswa Lantai 2\nJl. Merdeka No. 123, Kota Pendidikan\nIndonesia 12345';
  const email = s.kontak_email || 'halo@organisasi.id';
  const telepon = s.kontak_telepon || '+62 812 3456 7890';
  const instagram = s.kontak_instagram || '#';
  const twitter = s.kontak_twitter || '#';
  const facebook = s.kontak_facebook || '#';
  const mapsEmbed = s.kontak_maps_embed || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.495759714349!2d106.82283997576596!3d-6.198135893788737!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f41f71df4cb9%3A0x6b8d147bb4327774!2sBundaran%20HI!5e0!3m2!1sid!2sid!4v1700000000000!5m2!1sid!2sid';

  // Convert newline characters in alamat to JSX line breaks
  const alamatLines = alamat.split('\n');

  const socialStyle = {
    base: { background: '#f3f4f6', color: '#1F2937', padding: '12px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', transition: 'all 0.3s', textDecoration: 'none' },
    hover: { background: 'var(--primary)', color: '#fff' },
  };

  return (
    <section className="container" style={{ paddingTop: '120px', paddingBottom: '80px', minHeight: '80vh' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{ textAlign: 'center', marginBottom: '50px' }}
      >
        <h2 className="section-title">Kontak Kami</h2>
        <p className="section-subtitle">Jangan ragu untuk menghubungi kami melalui media di bawah ini atau kunjungi lokasi kami.</p>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px' }}>
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          style={{ background: '#fff', padding: '30px', borderRadius: '20px', boxShadow: 'var(--shadow-md)' }}
        >
          <h3 style={{ marginBottom: '24px', fontSize: '24px', fontWeight: '700' }}>Informasi Kontak</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--primary)', padding: '12px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>
                <FiMapPin />
              </div>
              <div>
                <h4 style={{ margin: '0 0 4px', color: 'var(--text-main)', fontSize: '18px' }}>Alamat</h4>
                <p style={{ margin: 0, color: 'var(--text-muted)', lineHeight: '1.6' }}>
                  {alamatLines.map((line, i) => (
                    <span key={i}>
                      {line}
                      {i < alamatLines.length - 1 && <br />}
                    </span>
                  ))}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--primary)', padding: '12px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>
                <FiMail />
              </div>
              <div>
                <h4 style={{ margin: '0 0 4px', color: 'var(--text-main)', fontSize: '18px' }}>Email</h4>
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                  <a href={`mailto:${email}`} style={{ color: 'inherit', textDecoration: 'none' }}>{email}</a>
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--primary)', padding: '12px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>
                <FiPhone />
              </div>
              <div>
                <h4 style={{ margin: '0 0 4px', color: 'var(--text-main)', fontSize: '18px' }}>Telepon</h4>
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                  <a href={`tel:${telepon.replace(/\s/g, '')}`} style={{ color: 'inherit', textDecoration: 'none' }}>{telepon}</a>
                </p>
              </div>
            </div>
          </div>

          <h3 style={{ margin: '40px 0 20px', fontSize: '24px', fontWeight: '700' }}>Media Sosial</h3>
          <div style={{ display: 'flex', gap: '16px' }}>
            <a
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
              style={socialStyle.base}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#f3f4f6'; e.currentTarget.style.color = '#1F2937'; }}
              aria-label="Instagram"
            >
              <FiInstagram />
            </a>
            <a
              href={twitter}
              target="_blank"
              rel="noopener noreferrer"
              style={socialStyle.base}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#f3f4f6'; e.currentTarget.style.color = '#1F2937'; }}
              aria-label="Twitter / X"
            >
              <FiTwitter />
            </a>
            <a
              href={facebook}
              target="_blank"
              rel="noopener noreferrer"
              style={socialStyle.base}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#f3f4f6'; e.currentTarget.style.color = '#1F2937'; }}
              aria-label="Facebook"
            >
              <FiFacebook />
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          style={{ background: '#fff', borderRadius: '20px', overflow: 'hidden', boxShadow: 'var(--shadow-md)', minHeight: '400px' }}
        >
          <iframe 
            src={mapsEmbed}
            width="100%" 
            height="100%" 
            style={{ border: 0, display: 'block', minHeight: '400px' }} 
            allowFullScreen="" 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
            title="Lokasi Organisasi"
          ></iframe>
        </motion.div>
      </div>
    </section>
  );
}
