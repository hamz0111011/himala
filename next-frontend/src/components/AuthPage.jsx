'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import {
  FiMail, FiLock, FiLogIn, FiEye, FiEyeOff,
  FiUser, FiPhone, FiMapPin, FiBriefcase, FiCheckCircle,
  FiArrowRight, FiUserPlus, FiBook,
} from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import api from '@/api/axios';

// ─── Shared helpers ───────────────────────────────────────────────────────────
const shakeVariants = {
  shake: {
    x: [0, -10, 10, -8, 8, -4, 4, 0],
    transition: { duration: 0.5 },
  },
};

const fieldVariants = {
  initial: { opacity: 0, x: -18 },
  animate: (i) => ({
    opacity: 1, x: 0,
    transition: { duration: 0.35, delay: 0.1 + i * 0.07, ease: 'easeOut' },
  }),
};

const logoVariants = {
  initial: { scale: 0, rotate: -180 },
  animate: {
    scale: 1, rotate: 0,
    transition: { type: 'spring', stiffness: 200, damping: 15, delay: 0.1 },
  },
};

function EyeToggle({ show, onToggle }) {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileTap={{ scale: 0.82 }}
      style={{
        position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
        background: 'none', border: 'none', cursor: 'pointer',
        color: '#9ca3af', fontSize: '16px', padding: '4px',
        display: 'flex', alignItems: 'center',
      }}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={show ? 'off' : 'on'}
          initial={{ opacity: 0, rotate: -90 }}
          animate={{ opacity: 1, rotate: 0 }}
          exit={{ opacity: 0, rotate: 90 }}
          transition={{ duration: 0.15 }}
        >
          {show ? <FiEyeOff /> : <FiEye />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

// ─── Login Form ───────────────────────────────────────────────────────────────
function LoginForm({ onSwitchTab }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [focused, setFocused] = useState('');
  const { memberLogin } = useAuth();

  const inputStyle = (name) => ({
    paddingLeft: '44px',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    borderColor: focused === name ? 'var(--primary)' : undefined,
    boxShadow: focused === name ? '0 0 0 3px rgba(16,185,129,0.15)' : undefined,
  });
  const iconStyle = (name) => ({
    position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
    color: focused === name ? 'var(--primary)' : '#9ca3af',
    transition: 'color 0.2s', fontSize: '16px', pointerEvents: 'none',
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setShake(false);
    try {
      await memberLogin(email, password);
      window.location.href = '/dashboard-anggota';
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        (err?.message === 'Network Error' ? 'Tidak dapat terhubung ke server.' : null) ||
        'Login gagal. Silakan coba lagi.';
      setError(msg);
      setShake(true);
      setTimeout(() => setShake(false), 600);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {/* Logo */}
      <motion.div variants={logoVariants} initial="initial" animate="animate" style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div style={{
          width: '64px', height: '64px',
          background: 'linear-gradient(135deg, #047857, #10B981)',
          borderRadius: '18px',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '28px', color: '#fff',
          boxShadow: '0 8px 24px rgba(16,185,129,0.4)',
        }}>
          <FiLogIn />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        style={{ textAlign: 'center', marginBottom: '28px' }}
      >
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--primary-dark)', marginBottom: '5px' }}>
          Masuk ke Akun
        </h2>
        <p style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.6 }}>
          Akses fitur khusus anggota organisasi.
        </p>
      </motion.div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            key="err"
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="alert error"
            style={{ marginBottom: '16px' }}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.form onSubmit={handleSubmit} variants={shakeVariants} animate={shake ? 'shake' : ''}>
        {/* Email */}
        <motion.div custom={0} variants={fieldVariants} initial="initial" animate="animate" className="form-group">
          <label><span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FiMail size={13} /> Email</span></label>
          <div style={{ position: 'relative' }}>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              onFocus={() => setFocused('email')} onBlur={() => setFocused('')}
              required placeholder="contoh@email.com" style={inputStyle('email')} />
            <FiMail style={iconStyle('email')} />
          </div>
        </motion.div>

        {/* Password */}
        <motion.div custom={1} variants={fieldVariants} initial="initial" animate="animate" className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <label style={{ margin: 0 }}><span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FiLock size={13} /> Password</span></label>
            <Link href="/login/lupa-password" style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600 }}>Lupa Password?</Link>
          </div>
          <div style={{ position: 'relative' }}>
            <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
              onFocus={() => setFocused('password')} onBlur={() => setFocused('')}
              required placeholder="Masukkan password Anda"
              style={{ ...inputStyle('password'), paddingRight: '44px' }} />
            <FiLock style={iconStyle('password')} />
            <EyeToggle show={showPassword} onToggle={() => setShowPassword(v => !v)} />
          </div>
        </motion.div>

        {/* Submit */}
        <motion.div custom={2} variants={fieldVariants} initial="initial" animate="animate">
          <motion.button
            className="btn" type="submit" disabled={loading}
            whileHover={!loading ? { scale: 1.02, boxShadow: '0 8px 25px rgba(16,185,129,0.45)' } : {}}
            whileTap={!loading ? { scale: 0.97 } : {}}
            style={{ width: '100%', marginTop: '6px', fontSize: '15px', padding: '13px' }}
          >
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.span key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                  <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                    style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block' }} />
                  Memproses...
                </motion.span>
              ) : (
                <motion.span key="t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <FiLogIn /> Masuk sebagai Anggota
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </motion.div>
      </motion.form>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
        style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#6b7280' }}>
        Belum punya akun?{' '}
        <button onClick={() => onSwitchTab(1)}
          style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', fontSize: '13px', padding: 0 }}>
          Daftar di sini →
        </button>
      </motion.p>
    </div>
  );
}

// ─── Register Form ────────────────────────────────────────────────────────────
const emptyForm = { full_name: '', email: '', phone: '', region: '', job_title: '', campus: '', password: '', confirm_password: '' };

const CAMPUS_LIST = [
  'UNIVERSITAS SYIAH KUALA BANDA ACEH',
  'UNIVERSITAS ISLAM NEGERI  AR-RANIRY BANDA ACEH',
  'UNIVERSITAS MALIKUSSALEH LHOKSUMAWE',
  'UNIVERSITAS ISLAM NEGERI SULTANAH NAHRASIYAH LHOKSUMAWE',
  'POLITEKNIK NEGERI LHOKSUMAWE',
  'UNIVERSITAS SAMUDERA LANGSA',
  'INSTITUT AGAMA ISLAM NEGERI ZAWIYAH COT KALA LANGSA',
  'INSTITUT AGAMA ISLAM JAMAIYAH MAHMUDIYAH TANJUNG PURA',
  'SEKOLAH TINGGI KEGURUAN DAN ILMU PENDIDIKAN AL-MAKSUM STABAT',
  'UNIVERSITAS PUTRA ABADI LANGKAT',
  'AKEDEMI KEBIDANAN PEMKAB LANGKAT',
  'INSTITUT AGAMA ISLAM SYEKH ABDUL HALIM BINJAI',
  'SEKOLAH TINGGI AGAMA ISLAM AL-WASHLIYAH BINJAI',
  'SEKOLAH TINGGI KEGURUAN DAN ILMU PENDIDIKAN BUDIDAYA BINJAI',
  'UNIVERSITAS SUMATERA UTARA',
  'UNIVERSITAS ISLAM NEGERI SUMATERA UTARA',
  'UNIVERSITAS NEGERI MEDAN',
  'POLITEKNIK NEGERI MEDAN',
  'UNIVERSITAS PEMBANGUNAN PANCA BUDI MEDAN',
  'UNIVERSITAS MUHAMMADIYAH SUMATERA UTARA',
  'UNIVERSITAS ISLAM SUMATERA UTARA',
  'UNIVERSITAS MEDAN AREA',
  'UNIVERSITAS MUSLIM NUSANTARA',
  'UNIVERSITAS PRIMA INDONESIA',
  'UNIVERSITAS DEZTRON INDONESIA',
  'UNIVERSITAS NAHDHATUL ULAMA SUMATERA UTARA',
  'UNIVERSITAS NEGERI PADANG',
  'UNIVERSITAS ANDALAS SUMATERA BARAT',
  'UNIVERSITAS ISLAM NEGERI IMAM BONJOL PADANG',
  'UNIVERSITAS JAMBI',
  'UNIVERSITAS SRIWIJAYA',
  'UNIVERSITAS ISLAM NEGERI RADEN INTAN PALEMBANG',
  'UNIVERSITAS NEGERI RIAU',
  'UNIVERSITAS ISLAM NEGERI SULTAN SYARIF KASIM RIAU',
  'UNIVERSITAS NEGERI BENGKULU',
  'UNIVERSITAS NEGERI LAMPUNG',
  'INSTITUT TEKNOLOGI SUMATERA',
  'UNIVERSITAS INDONESIA',
  'UNIVERSITAS ISLAM NEGERI SYARIF HIDAYATULLAH JAKARTA',
  'UNVERSITAS NEGERI JAKARTA',
  'IPB UNIVERSITY',
  'UNIVERSITAS PADJAJARAN',
  'UNIVERSITAS ISLAM NEGERI SUNAN GUNUNG DJATI BANDUNG',
  'UNIVERSITAS PENDIDIKAN INDONESIA',
  'INSTITUT TEKNOLOGI BANDUNG',
  'UNIVERSITAS GAJAHMADA',
  'UNIVERSITAS ISLAM NEGERI SUNAN KALIJAGA YOGYAKARTA',
  'UNIVERSITAS DIPONOGORO',
  'UNIVERSITAS ISLAM NEGERI WALISONGO SEMARANG',
  'UNIVERSITAS NEGERI SEMARANG',
  'UNIVERSITAS AIRLANGGA SURABAYA',
  'UNIVERSITAS ISLAM NEGERI SUNAN AMPEL SURABAYA',
  'UNIVERSITAS BARAWIJAYA MALANG',
  'UNIVERSITAS ISLAM NEGERI MAULANA MALIK IBRAHIM MALANG',
  'UNIVERSITAS UDAYANA',
  'UNIVERSITAS MATARAM',
  'UNIVERSITAS LAMBUNG MANGKURANG BANJARMASIN'
];

function RegisterForm({ onSwitchTab }) {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [shake, setShake] = useState(false);
  const [focused, setFocused] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  const inputStyle = (name) => ({
    paddingLeft: '44px',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    borderColor: focused === name ? 'var(--primary)' : undefined,
    boxShadow: focused === name ? '0 0 0 3px rgba(16,185,129,0.15)' : undefined,
  });
  const iconStyle = (name) => ({
    position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
    color: focused === name ? 'var(--primary)' : '#9ca3af',
    transition: 'color 0.2s', fontSize: '16px', pointerEvents: 'none',
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setShake(false);
    if (form.password !== form.confirm_password) {
      setError('Konfirmasi password tidak cocok.');
      setShake(true); setTimeout(() => setShake(false), 600); return;
    }
    if (form.password.length < 6) {
      setError('Password minimal 6 karakter.');
      setShake(true); setTimeout(() => setShake(false), 600); return;
    }
    setLoading(true);
    try {
      await api.post('/members', { full_name: form.full_name, email: form.email, phone: form.phone, region: form.region, job_title: form.job_title, campus: form.campus, password: form.password, confirm_password: form.confirm_password });
      setSuccess(true);
    } catch (err) {
      const msg = err?.response?.data?.message || (err?.message === 'Network Error' ? 'Tidak dapat terhubung ke server.' : null) || 'Pendaftaran gagal. Silakan coba lagi.';
      setError(msg);
      setShake(true); setTimeout(() => setShake(false), 600);
    } finally { setLoading(false); }
  }

  if (success) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{ textAlign: 'center', padding: '20px 0' }}>
        {[...Array(6)].map((_, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, y: 0, x: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0], y: [-20, -80 - i * 12], x: [(i % 2 === 0 ? 1 : -1) * i * 12, (i % 2 === 0 ? 1 : -1) * i * 28], scale: [0, 1, 0.5] }}
            transition={{ delay: 0.15 + i * 0.08, duration: 1.2 }}
            style={{ position: 'absolute', top: '30%', left: '50%', width: '8px', height: '8px', borderRadius: '50%', background: ['#10B981', '#047857', '#34D399', '#6EE7B7', '#A7F3D0', '#059669'][i], pointerEvents: 'none' }}
          />
        ))}
        <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.1 }}
          style={{ fontSize: '64px', color: 'var(--primary)', marginBottom: '20px', display: 'flex', justifyContent: 'center' }}>
          <FiCheckCircle />
        </motion.div>
        <motion.h2 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '10px' }}>
          Pendaftaran Berhasil!
        </motion.h2>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          style={{ color: 'var(--text-muted)', lineHeight: 1.8, marginBottom: '28px', fontSize: '14px' }}>
          Akun Anda sedang menunggu verifikasi admin. Anda bisa login setelah akun diaktifkan.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <button onClick={() => onSwitchTab(0)} className="btn" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            Pergi ke Login <FiArrowRight />
          </button>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div>
      {/* Logo */}
      <motion.div variants={logoVariants} initial="initial" animate="animate" style={{ textAlign: 'center', marginBottom: '16px' }}>
        <div style={{ width: '64px', height: '64px', background: 'linear-gradient(135deg, #047857, #10B981)', borderRadius: '18px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', color: '#fff', boxShadow: '0 8px 24px rgba(16,185,129,0.4)' }}>
          <FiUserPlus />
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
        style={{ textAlign: 'center', marginBottom: '22px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--primary-dark)', marginBottom: '5px' }}>Daftar Jadi Anggota</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: 1.6 }}>Akun aktif setelah diverifikasi admin.</p>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div key="err" initial={{ opacity: 0, y: -8, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }}
            className="alert error" style={{ marginBottom: '14px' }}>{error}</motion.div>
        )}
      </AnimatePresence>

      <motion.form onSubmit={handleSubmit} variants={shakeVariants} animate={shake ? 'shake' : ''}>
        {/* Nama */}
        <motion.div custom={0} variants={fieldVariants} initial="initial" animate="animate" className="form-group">
          <label htmlFor="r-full_name"><span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FiUser size={13} /> Nama Lengkap <span style={{ color: '#ef4444' }}>*</span></span></label>
          <div style={{ position: 'relative' }}>
            <input id="r-full_name" name="full_name" type="text" value={form.full_name} onChange={handleChange}
              onFocus={() => setFocused('full_name')} onBlur={() => setFocused('')}
              required placeholder="Nama lengkap Anda" autoComplete="name" style={inputStyle('full_name')} />
            <FiUser style={iconStyle('full_name')} />
          </div>
        </motion.div>

        {/* Email */}
        <motion.div custom={1} variants={fieldVariants} initial="initial" animate="animate" className="form-group">
          <label htmlFor="r-email"><span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FiMail size={13} /> Email <span style={{ color: '#ef4444' }}>*</span></span></label>
          <div style={{ position: 'relative' }}>
            <input id="r-email" name="email" type="email" value={form.email} onChange={handleChange}
              onFocus={() => setFocused('email')} onBlur={() => setFocused('')}
              required placeholder="contoh@email.com" autoComplete="email" style={inputStyle('email')} />
            <FiMail style={iconStyle('email')} />
          </div>
        </motion.div>

        {/* HP & Wilayah */}
        <motion.div custom={2} variants={fieldVariants} initial="initial" animate="animate">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label htmlFor="r-phone"><span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FiPhone size={13} /> No. HP</span></label>
              <div style={{ position: 'relative' }}>
                <input id="r-phone" name="phone" type="tel" value={form.phone} onChange={handleChange}
                  onFocus={() => setFocused('phone')} onBlur={() => setFocused('')}
                  placeholder="08xx-xxxx" style={inputStyle('phone')} />
                <FiPhone style={iconStyle('phone')} />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="r-region"><span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FiMapPin size={13} /> Wilayah</span></label>
              <div style={{ position: 'relative' }}>
                <input id="r-region" name="region" type="text" value={form.region} onChange={handleChange}
                  onFocus={() => setFocused('region')} onBlur={() => setFocused('')}
                  placeholder="Kota / Kab." style={inputStyle('region')} />
                <FiMapPin style={iconStyle('region')} />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Jabatan */}
        <motion.div custom={3} variants={fieldVariants} initial="initial" animate="animate" className="form-group">
          <label htmlFor="r-job_title"><span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FiBriefcase size={13} /> Jabatan</span></label>
          <select id="r-job_title" name="job_title" value={form.job_title} onChange={handleChange}
            onFocus={() => setFocused('job_title')} onBlur={() => setFocused('')}
            style={{ width: '100%', padding: '12px 16px', border: `1px solid ${focused === 'job_title' ? 'var(--primary)' : '#D1D5DB'}`, borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit', background: '#fff', color: form.job_title ? 'var(--text-main)' : '#9ca3af', cursor: 'pointer', transition: 'border-color 0.2s, box-shadow 0.2s', boxShadow: focused === 'job_title' ? '0 0 0 3px rgba(16,185,129,0.15)' : undefined }}>
            <option value="">— Pilih Jabatan —</option>
            <optgroup label="━━ Dewan Pengurus Besar">
              <option value="ketua umum">Ketua Umum</option>
              <option value="sekretaris jendral">Sekretaris Jendral</option>
              <option value="bendahara umum">Bendahara Umum</option>
              <option value="ketua harian">Ketua Harian</option>
              {['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map(n => (
                <option key={n} value={`wakil ketua ${n.toLowerCase()}`}>Wakil Ketua {n}</option>
              ))}
              <option value="wakil sekretaris i">Wakil Sekretaris I</option>
              <option value="wakil sekretaris ii">Wakil Sekretaris II</option>
              <option value="wakil bendahara">Wakil Bendahara</option>
            </optgroup>
            <optgroup label="━━ Pengurus Besar Departemen">
              <option value="ketua departemen pendidikan">Ketua Dept. Pendidikan</option>
              <option value="ketua departemen olahraga dan kesenian">Ketua Dept. Olahraga dan Kesenian</option>
              <option value="ketua departemen ketenagakerjaan">Ketua Dept. Ketenagakerjaan</option>
              <option value="ketua departemen kesehatan">Ketua Dept. Kesehatan</option>
              <option value="ketua departemen lingkungan hidup">Ketua Dept. Lingkungan Hidup</option>
              <option value="ketua departemen sumber daya manusia">Ketua Dept. Sumber Daya Manusia</option>
              <option value="ketua departemen koperasi">Ketua Dept. Koperasi, UMKM & Ekonomi Kreatif</option>
              <option value="ketua departemen pariwisata dan kebudayaan">Ketua Dept. Pariwisata dan Kebudayaan</option>
              <option value="ketua departemen agama">Ketua Dept. Agama</option>
              <option value="ketua departemen sosial dan pengabdian">Ketua Dept. Sosial dan Pengabdian Masyarakat</option>
              <option value="ketua departemen kaderisasi">Ketua Dept. Kaderisasi dan Organisasi</option>
              <option value="ketua departemen pengembangan komisariat">Ketua Dept. Pengembangan Komisariat dan Cabang</option>
              <option value="ketua departemen pertanian dan ketahanan">Ketua Dept. Pertanian dan Ketahanan Pangan</option>
              <option value="ketua departemen kelautan dan perikanan">Ketua Dept. Kelautan dan Perikanan</option>
              <option value="ketua departemen kebijakan publik">Ketua Dept. Kebijakan Publik dan Politik</option>
              <option value="ketua departemen hukum dan pendampingan">Ketua Dept. Hukum dan Pendampingan Masyarakat</option>
              <option value="ketua departemen media informasi">Ketua Dept. Media Informasi dan Komunikasi</option>
              <option value="ketua departemen digitalisasi">Ketua Dept. Digitalisasi</option>
              <option value="ketua departemen pemberdayaan perempuan">Ketua Dept. Pemberdayaan Perempuan</option>
              <option value="ketua departemen perlindungan perempuan dan anak">Ketua Dept. Perlindungan Perempuan dan Anak</option>
              <option value="anggota departemen">Anggota Departemen</option>
            </optgroup>
            <optgroup label="━━ Dewan Pembina">
              <option value="ketua dewan pembina">Ketua Dewan Pembina</option>
              <option value="wakil ketua dewan pembina">Wakil Ketua Dewan Pembina</option>
              <option value="sekretaris dewan pembina">Sekretaris Dewan Pembina</option>
              <option value="anggota dewan pembina">Anggota Dewan Pembina</option>
            </optgroup>
            <optgroup label="━━ Dewan Penasehat">
              <option value="ketua dewan penasehat">Ketua Dewan Penasehat</option>
              <option value="wakil ketua dewan penasehat">Wakil Ketua Dewan Penasehat</option>
              <option value="sekretaris dewan penasehat">Sekretaris Dewan Penasehat</option>
              <option value="anggota dewan penasehat">Anggota Dewan Penasehat</option>
            </optgroup>
            <optgroup label="━━ Dewan Pertimbangan">
              <option value="ketua dewan pertimbangan">Ketua Dewan Pertimbangan</option>
              <option value="wakil ketua dewan pertimbangan">Wakil Ketua Dewan Pertimbangan</option>
              <option value="sekretaris dewan pertimbangan">Sekretaris Dewan Pertimbangan</option>
              <option value="anggota dewan pertimbangan">Anggota Dewan Pertimbangan</option>
            </optgroup>
            <optgroup label="━━ Dewan Pengurus Komisariat">
              <option value="ketua komisariat">Ketua Komisariat</option>
              <option value="Wakil Ketua Komisariat">Wakil Ketua Komisariat</option>
              <option value="sekretaris komisariat">Sekretaris Komisariat</option>
              <option value="wakil sekretaris komisariat">Wakil Sekretaris Komisariat</option>
              <option value="bendahara komisariat">Bendahara Komisariat</option>
              <option value="wakil bendahara">Wakil Bendahara Komisariat</option>
            </optgroup>
            <optgroup label="━━ Anggota Umum">
              <option value="anggota">Anggota Umum</option>
            </optgroup>
          </select>
        </motion.div>

        {/* Asal Kampus */}
        <motion.div custom={4} variants={fieldVariants} initial="initial" animate="animate" className="form-group">
          <label htmlFor="r-campus"><span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FiBook size={13} /> Asal Kampus</span></label>
          <select id="r-campus" name="campus" value={form.campus} onChange={handleChange}
            onFocus={() => setFocused('campus')} onBlur={() => setFocused('')}
            style={{ width: '100%', padding: '12px 16px', border: `1px solid ${focused === 'campus' ? 'var(--primary)' : '#D1D5DB'}`, borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit', background: '#fff', color: form.campus ? 'var(--text-main)' : '#9ca3af', cursor: 'pointer', transition: 'border-color 0.2s, box-shadow 0.2s', boxShadow: focused === 'campus' ? '0 0 0 3px rgba(16,185,129,0.15)' : undefined }}>
            <option value="">— Pilih Asal Kampus —</option>
            {CAMPUS_LIST.map((campus) => (
              <option key={campus} value={campus}>{campus}</option>
            ))}
          </select>
        </motion.div>

        {/* Divider */}
        <motion.div custom={5} variants={fieldVariants} initial="initial" animate="animate"
          style={{ borderTop: '1px solid #e5e7eb', margin: '4px 0 16px' }} />

        {/* Password */}
        <motion.div custom={6} variants={fieldVariants} initial="initial" animate="animate" className="form-group">
          <label htmlFor="r-password"><span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FiLock size={13} /> Password <span style={{ color: '#ef4444' }}>*</span></span></label>
          <div style={{ position: 'relative' }}>
            <input id="r-password" name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange}
              onFocus={() => setFocused('password')} onBlur={() => setFocused('')}
              required minLength={6} placeholder="Minimal 6 karakter" autoComplete="new-password"
              style={{ ...inputStyle('password'), paddingRight: '44px' }} />
            <FiLock style={iconStyle('password')} />
            <EyeToggle show={showPassword} onToggle={() => setShowPassword(v => !v)} />
          </div>
        </motion.div>

        {/* Konfirmasi Password */}
        <motion.div custom={7} variants={fieldVariants} initial="initial" animate="animate" className="form-group">
          <label htmlFor="r-confirm_password"><span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FiLock size={13} /> Konfirmasi Password <span style={{ color: '#ef4444' }}>*</span></span></label>
          <div style={{ position: 'relative' }}>
            <input id="r-confirm_password" name="confirm_password" type={showConfirm ? 'text' : 'password'} value={form.confirm_password} onChange={handleChange}
              onFocus={() => setFocused('confirm_password')} onBlur={() => setFocused('')}
              required placeholder="Ulangi password Anda" autoComplete="new-password"
              style={{ ...inputStyle('confirm_password'), paddingRight: '44px', borderColor: form.confirm_password && form.confirm_password !== form.password ? '#ef4444' : focused === 'confirm_password' ? 'var(--primary)' : undefined }} />
            <FiLock style={iconStyle('confirm_password')} />
            <EyeToggle show={showConfirm} onToggle={() => setShowConfirm(v => !v)} />
          </div>
          <AnimatePresence>
            {form.confirm_password && form.confirm_password !== form.password && (
              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>Password tidak cocok</motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Submit */}
        <motion.div custom={8} variants={fieldVariants} initial="initial" animate="animate">
          <motion.button className="btn" type="submit" disabled={loading}
            whileHover={!loading ? { scale: 1.02, boxShadow: '0 8px 25px rgba(16,185,129,0.45)' } : {}}
            whileTap={!loading ? { scale: 0.97 } : {}}
            style={{ width: '100%', marginTop: '6px', fontSize: '15px', padding: '13px' }}>
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.span key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                  <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                    style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block' }} />
                  Memproses...
                </motion.span>
              ) : (
                <motion.span key="t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <FiUserPlus /> Daftar Sekarang
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </motion.div>
      </motion.form>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
        style={{ textAlign: 'center', marginTop: '18px', fontSize: '13px', color: 'var(--text-muted)' }}>
        Sudah punya akun?{' '}
        <button onClick={() => onSwitchTab(0)}
          style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', fontSize: '13px', padding: 0 }}>
          ← Login di sini
        </button>
      </motion.p>
    </div>
  );
}

// ─── Main AuthPage ────────────────────────────────────────────────────────────
const TABS = ['Login', 'Daftar'];
const SWIPE_THRESHOLD = 60; // px minimum untuk trigger swipe

export default function AuthPage({ defaultTab = 0 }) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [direction, setDirection] = useState(0); // -1 = kiri, 1 = kanan
  const dragX = useMotionValue(0);
  const router = useRouter();
  const { member } = useAuth();

  useEffect(() => {
    if (member) router.push('/dashboard-anggota');
  }, [member, router]);

  function switchTab(newTab) {
    if (newTab === activeTab) return;
    setDirection(newTab > activeTab ? 1 : -1);
    setActiveTab(newTab);
  }

  function handleDragEnd(_, info) {
    const offset = info.offset.x;
    if (offset < -SWIPE_THRESHOLD && activeTab < TABS.length - 1) {
      switchTab(activeTab + 1); // swipe kiri → tab berikutnya
    } else if (offset > SWIPE_THRESHOLD && activeTab > 0) {
      switchTab(activeTab - 1); // swipe kanan → tab sebelumnya
    }
  }

  const slideVariants = {
    enter: (dir) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { x: 0, opacity: 1, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
    exit: (dir) => ({ x: dir > 0 ? '-60%' : '60%', opacity: 0, transition: { duration: 0.28, ease: 'easeIn' } }),
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-main)',
        position: 'relative',
        overflow: 'hidden',
        padding: '80px 20px 40px',
      }}
    >
      {/* Background orbs */}
      <motion.div
        animate={{ x: [0, 35, -20, 0], y: [0, -45, 25, 0], scale: [1, 1.12, 0.93, 1] }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
        style={{ position: 'fixed', top: '-120px', left: '-120px', width: '450px', height: '450px', background: 'radial-gradient(circle, rgba(16,185,129,0.13) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0 }}
      />
      <motion.div
        animate={{ x: [0, -28, 18, 0], y: [0, 38, -22, 0], scale: [1, 0.9, 1.07, 1] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
        style={{ position: 'fixed', bottom: '-100px', right: '-100px', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(4,120,87,0.1) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0 }}
      />

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{
          background: '#fff',
          borderRadius: '28px',
          width: '100%',
          maxWidth: '500px',
          boxShadow: '0 25px 60px rgba(4,120,87,0.12), 0 8px 24px rgba(0,0,0,0.06)',
          border: '1px solid rgba(16,185,129,0.15)',
          position: 'relative',
          zIndex: 1,
          overflow: 'hidden',
        }}
      >
        {/* ─── Tab Bar ─── */}
        <div style={{
          display: 'flex',
          background: '#f9fafb',
          borderBottom: '1px solid rgba(16,185,129,0.12)',
          position: 'relative',
          userSelect: 'none',
        }}>
          {TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => switchTab(i)}
              style={{
                flex: 1,
                padding: '14px 0',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: activeTab === i ? 700 : 500,
                color: activeTab === i ? 'var(--primary-dark)' : '#9ca3af',
                transition: 'color 0.2s',
                position: 'relative',
                fontFamily: 'inherit',
              }}
            >
              {tab}
            </button>
          ))}

          {/* Sliding indicator */}
          <motion.div
            layout
            layoutId="tab-indicator"
            animate={{ left: `${activeTab * 50}%` }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: '50%',
              height: '3px',
              background: 'linear-gradient(90deg, #047857, #10B981)',
              borderRadius: '3px 3px 0 0',
            }}
          />
        </div>

        {/* Swipe hint dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', padding: '10px 0 0' }}>
          {TABS.map((_, i) => (
            <motion.div
              key={i}
              animate={{ width: activeTab === i ? 20 : 6, background: activeTab === i ? '#10B981' : '#D1D5DB' }}
              transition={{ duration: 0.3 }}
              style={{ height: '6px', borderRadius: '3px' }}
            />
          ))}
        </div>

        {/* ─── Swipeable Content ─── */}
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.12}
          onDragEnd={handleDragEnd}
          style={{ x: dragX, cursor: 'grab', touchAction: 'pan-y' }}
          whileDrag={{ cursor: 'grabbing' }}
        >
          <div style={{ overflow: 'hidden' }}>
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={activeTab}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                style={{ padding: '28px 36px 36px', willChange: 'transform, opacity' }}
              >
                {activeTab === 0
                  ? <LoginForm onSwitchTab={switchTab} />
                  : <RegisterForm onSwitchTab={switchTab} />
                }
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Swipe hint text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          style={{ textAlign: 'center', fontSize: '11px', color: '#c4c4c4', paddingBottom: '14px', marginTop: '-8px' }}
        >
          ← geser untuk berpindah →
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
