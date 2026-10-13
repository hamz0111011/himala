'use client';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/api/axios';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // 'success' | 'error'
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Link reset tidak valid. Pastikan kamu menggunakan link dari email.');
    }
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (password !== confirmPassword) {
      setStatus('error');
      setMessage('Konfirmasi password tidak cocok. Periksa kembali.');
      return;
    }
    if (password.length < 6) {
      setStatus('error');
      setMessage('Password minimal harus 6 karakter.');
      return;
    }

    setLoading(true);
    setStatus(null);
    setMessage('');

    try {
      const res = await api.post('/auth/reset-password', { token, password });
      setStatus('success');
      setMessage(res.data.message);
      // Arahkan ke login setelah 3 detik
      setTimeout(() => router.push('/login'), 3000);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        (err?.message === 'Network Error'
          ? 'Tidak dapat terhubung ke server. Periksa koneksi Anda.'
          : null) ||
        'Terjadi kesalahan. Coba lagi.';
      setStatus('error');
      setMessage(msg);
    } finally {
      setLoading(false);
    }
  }

  // Strength indicator
  const strength = (() => {
    if (!password) return null;
    if (password.length < 6) return { label: 'Lemah', color: '#EF4444', width: '30%' };
    if (password.length < 10) return { label: 'Cukup', color: '#F59E0B', width: '60%' };
    return { label: 'Kuat', color: '#10B981', width: '100%' };
  })();

  return (
    <motion.div
      className="login-page"
      style={{ background: 'var(--bg-main)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="login-card"
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        style={{
          boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
          border: '1px solid var(--glass-border)',
        }}
      >
        {/* Icon */}
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            fontSize: 28,
          }}
        >
          🔒
        </div>

        <h1 style={{ color: 'var(--primary-dark)', marginBottom: 8 }}>Buat Password Baru</h1>
        <p
          style={{
            textAlign: 'center',
            marginBottom: 28,
            fontSize: 14,
            color: '#6b7268',
            lineHeight: 1.7,
          }}
        >
          Masukkan password baru untuk akun anggota kamu.
        </p>

        <AnimatePresence mode="wait">
          {status === 'success' ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                background: '#F0FDF4',
                border: '1px solid #BBF7D0',
                borderRadius: 12,
                padding: '24px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
              <p style={{ color: '#15803D', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>
                Password Berhasil Diperbarui!
              </p>
              <p style={{ color: '#166534', fontSize: 14, lineHeight: 1.7 }}>{message}</p>
              <p style={{ color: '#6b7268', fontSize: 13, marginTop: 12 }}>
                Mengalihkan ke halaman login dalam 3 detik...
              </p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {status === 'error' && (
                <div className="alert error" style={{ marginBottom: 20 }}>
                  ⚠️ {message}
                </div>
              )}

              {/* Field Password Baru */}
              <div className="form-group">
                <label>Password Baru</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Minimal 6 karakter"
                    style={{ paddingRight: 48 }}
                    disabled={!token}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    style={{
                      position: 'absolute',
                      right: 14,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: 18,
                      color: '#9ca3af',
                      lineHeight: 1,
                    }}
                    title={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>

                {/* Password strength bar */}
                {strength && (
                  <div style={{ marginTop: 8 }}>
                    <div
                      style={{
                        height: 4,
                        background: '#e5e7eb',
                        borderRadius: 4,
                        overflow: 'hidden',
                      }}
                    >
                      <motion.div
                        style={{
                          height: '100%',
                          background: strength.color,
                          borderRadius: 4,
                        }}
                        initial={{ width: '0%' }}
                        animate={{ width: strength.width }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                    <p style={{ fontSize: 12, color: strength.color, marginTop: 4, fontWeight: 600 }}>
                      Kekuatan: {strength.label}
                    </p>
                  </div>
                )}
              </div>

              {/* Field Konfirmasi */}
              <div className="form-group">
                <label>Konfirmasi Password Baru</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Ulangi password baru"
                  disabled={!token}
                  style={{
                    borderColor:
                      confirmPassword && password !== confirmPassword ? '#EF4444' : undefined,
                  }}
                />
                {confirmPassword && password !== confirmPassword && (
                  <p style={{ fontSize: 12, color: '#EF4444', marginTop: 4 }}>
                    Password tidak cocok
                  </p>
                )}
              </div>

              <button
                className="btn"
                type="submit"
                style={{ width: '100%', marginBottom: 16 }}
                disabled={loading || !token}
              >
                {loading ? (
                  <>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 16,
                        height: 16,
                        border: '2px solid rgba(255,255,255,0.4)',
                        borderTopColor: '#fff',
                        borderRadius: '50%',
                        animation: 'spin 0.7s linear infinite',
                      }}
                    />
                    Menyimpan...
                  </>
                ) : (
                  'Simpan Password Baru'
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 14, color: '#6b7268' }}>
          <Link href="/login/lupa-password" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            ← Minta link baru
          </Link>
        </p>
      </motion.div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </motion.div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="login-page" style={{ background: 'var(--bg-main)' }}>
        <div className="login-card" style={{ textAlign: 'center', color: '#6b7268' }}>
          Memuat...
        </div>
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  );
}
