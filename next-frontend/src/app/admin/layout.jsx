'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';

export default function AdminLayout({ children }) {
  const { admin, logout } = useAuth();
  const pathname = usePathname();
  const navigate = useRouter();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  function handleLogout() {
    setShowLogoutModal(true);
  }

  function confirmLogout() {
    logout();
    navigate.push('/admin/login');
  }

  const links = [
    { to: '/admin/dashboard', label: 'Ringkasan' },
    { to: '/admin/berita', label: 'Kelola Berita' },
    { to: '/admin/kegiatan', label: 'Kelola Kegiatan' },
    { to: '/admin/anggota', label: 'Kelola Anggota' },
    { to: '/admin/struktur-organisasi', label: 'Struktur Organisasi' },
    { to: '/admin/pengaturan', label: 'Pengaturan' },
  ];

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="brand">HIMALA — Admin</div>
        {links.map((link) => (
          <Link key={link.to} href={link.to} className={pathname === link.to ? 'active' : ''}>
            {link.label}
          </Link>
        ))}
        <a onClick={handleLogout} style={{ cursor: 'pointer' }}>Keluar</a>
      </aside>
      <main className="admin-content">
        <div className="admin-header">
          <div>Masuk sebagai <strong>{admin?.name}</strong></div>
        </div>
        {children}
      </main>

      <AnimatePresence>
        {showLogoutModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.5)',
              backdropFilter: 'blur(8px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              style={{
                background: '#fff',
                padding: '40px 30px',
                borderRadius: '24px',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                maxWidth: '400px',
                width: '100%',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '56px', marginBottom: '16px', lineHeight: 1 }}>👋</div>
              <h3 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '12px', color: 'var(--text-main)' }}>
                Konfirmasi Keluar
              </h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '32px', fontSize: '15px', lineHeight: '1.6' }}>
                Apakah Anda yakin ingin keluar dari panel admin?
              </p>
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                <button 
                  className="btn secondary" 
                  onClick={() => setShowLogoutModal(false)}
                  style={{ flex: 1, padding: '12px 0' }}
                >
                  Batal
                </button>
                <button 
                  className="btn danger" 
                  onClick={confirmLogout}
                  style={{ flex: 1, padding: '12px 0' }}
                >
                  Ya, Keluar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
