'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiMenu, FiX, FiGitPullRequest, FiHome, FiInfo, FiFileText, FiUser, FiShield, FiPhone, FiCalendar, FiChevronDown, FiMapPin } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const { member } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [tentangOpen, setTentangOpen] = useState(false);
  const dropdownRef = useRef(null);

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => { setIsOpen(false); setTentangOpen(false); };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setTentangOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <style>{`
        .nav-dropdown { position: relative; }
        .nav-dropdown-trigger {
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 15px;
          position: relative;
          cursor: pointer;
          background: none;
          border: none;
          color: inherit;
          font-family: inherit;
          padding: 0;
          transition: color 0.2s;
        }
        .nav-dropdown-trigger:hover { color: var(--primary); }
        .nav-dropdown-trigger .chevron {
          transition: transform 0.25s ease;
          font-size: 14px;
        }
        .nav-dropdown-trigger.open .chevron { transform: rotate(180deg); }
        .nav-dropdown-menu {
          position: absolute;
          top: calc(100% + 16px);
          left: 50%;
          transform: translateX(-50%);
          background: #ffffff;
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          box-shadow: 0 20px 40px rgba(0,0,0,0.12);
          min-width: 220px;
          z-index: 9999;
          overflow: hidden;
          animation: dropdownIn 0.2s ease;
        }
        @keyframes dropdownIn {
          from { opacity: 0; transform: translateX(-50%) translateY(-8px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        .nav-dropdown-menu a {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 20px;
          font-size: 14px;
          font-weight: 600;
          color: var(--text-main);
          transition: background 0.15s, color 0.15s;
          border-bottom: 1px solid #F3F4F6;
        }
        .nav-dropdown-menu a:last-child { border-bottom: none; }
        .nav-dropdown-menu a:hover {
          background: linear-gradient(90deg, #f0fdf4, #fff);
          color: var(--primary-dark);
        }
        .nav-dropdown-menu a .menu-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(16,185,129,0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary);
          font-size: 16px;
          flex-shrink: 0;
        }
        /* Mobile dropdown */
        .mobile-submenu {
          display: flex;
          flex-direction: column;
          background: #f9fafb;
          border-radius: 10px;
          margin-top: 6px;
          overflow: hidden;
        }
        .mobile-submenu a {
          padding: 10px 20px 10px 16px;
          font-size: 14px;
          font-weight: 600;
          color: var(--text-muted);
          border-left: 3px solid var(--primary-light);
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .mobile-submenu a:hover { color: var(--primary); }
      `}</style>

      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container">
          <Link href="/" className="brand" onClick={closeMenu} style={{ alignItems: 'center', gap: 10 }}>
            <Image
              src="/logo-himala.png"
              alt="Logo HIMALA"
              width={44}
              height={44}
              style={{ objectFit: 'contain' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
              <span style={{ fontSize: 22, fontWeight: 900, color: 'var(--primary-dark)', letterSpacing: 1 }}>HIMALA</span>
              <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', letterSpacing: 0.3 }}>Himpunan Mahasiswa Langkat</span>
            </div>
          </Link>

          <button className="nav-toggle" onClick={toggleMenu}>
            {isOpen ? <FiX /> : <FiMenu />}
          </button>

          <nav className={isOpen ? 'open' : ''}>
            <ul>
              <li><Link href="/" onClick={closeMenu}><FiHome /> Beranda</Link></li>

              {/* ===== DROPDOWN: TENTANG KAMI ===== */}
              <li className="nav-dropdown" ref={dropdownRef}>
                {/* Desktop — button trigger */}
                <button
                  className={`nav-dropdown-trigger ${tentangOpen ? 'open' : ''}`}
                  onClick={() => setTentangOpen(!tentangOpen)}
                  style={{ display: isOpen ? 'none' : undefined }}
                >
                  <FiInfo /> Tentang Kami
                  <FiChevronDown className="chevron" />
                </button>

                {/* Mobile — link utama + toggle expand */}
                {isOpen && (
                  <div>
                    <button
                      className={`nav-dropdown-trigger ${tentangOpen ? 'open' : ''}`}
                      onClick={() => setTentangOpen(!tentangOpen)}
                      style={{ width: '100%', justifyContent: 'space-between' }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FiInfo /> Tentang Kami</span>
                      <FiChevronDown className="chevron" />
                    </button>
                    {tentangOpen && (
                      <div className="mobile-submenu">
                        <Link href="/tentang" onClick={closeMenu}>
                          <FiInfo /> Tentang Kami
                        </Link>
                        <Link href="/tentang/struktur-organisasi" onClick={closeMenu}>
                          <FiGitPullRequest /> Struktur Organisasi
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* Desktop dropdown panel */}
                {!isOpen && tentangOpen && (
                  <div className="nav-dropdown-menu">
                    <Link href="/tentang" onClick={() => setTentangOpen(false)}>
                      <span className="menu-icon"><FiInfo /></span>
                      <div>
                        <div>Tentang Kami</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 400 }}>Sejarah, Visi & Misi</div>
                      </div>
                    </Link>
                    <Link href="/tentang/struktur-organisasi" onClick={() => setTentangOpen(false)}>
                      <span className="menu-icon"><FiGitPullRequest /></span>
                      <div>
                        <div>Struktur Organisasi</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 400 }}>Dewan Pengurus & Departemen</div>
                      </div>
                    </Link>
                  </div>
                )}
              </li>

              <li><Link href="/berita" onClick={closeMenu}><FiFileText /> Berita</Link></li>
              <li><Link href="/kegiatan" onClick={closeMenu}><FiCalendar /> Kegiatan</Link></li>
              <li><Link href="/wilayah" onClick={closeMenu}><FiMapPin /> Wilayah</Link></li>
              <li><Link href="/kontak" onClick={closeMenu}><FiPhone /> Kontak</Link></li>
              <li>
                {member ? (
                  <Link href="/dashboard-anggota" onClick={closeMenu} style={{ fontWeight: '700', color: 'var(--primary)' }}>
                    <FiUser /> Dashboard Anggota
                  </Link>
                ) : (
                  <Link href="/login" onClick={closeMenu} style={{ fontWeight: '700', color: 'var(--primary)' }}>
                    <FiUser /> Login Anggota
                  </Link>
                )}
              </li>
              <li>
                <Link href="/admin/login" onClick={closeMenu} className="btn" style={{ padding: '8px 20px', color: '#fff' }}>
                  <FiShield /> Admin
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </header>
    </>
  );
}
