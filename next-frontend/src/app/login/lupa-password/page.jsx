'use client';
import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/api/axios';

export default function LupaPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // 'success' | 'error'
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    setMessage('');

    try {
      const res = await api.post('/auth/forgot-password', { email });
      setStatus('success');
      setMessage(res.data.message);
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
          🔑
        </div>

        <h1 style={{ color: 'var(--primary-dark)', marginBottom: 8 }}>Lupa Password?</h1>
        <p
          style={{
            textAlign: 'center',
            marginBottom: 28,
            fontSize: 14,
            color: '#6b7268',
            lineHeight: 1.7,
          }}
        >
          Masukkan email yang terdaftar. Kami akan mengirimkan link reset password ke email kamu.
        </p>

        <AnimatePresence mode="wait">
          {status === 'success' ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              style={{
                background: '#F0FDF4',
                border: '1px solid #BBF7D0',
                borderRadius: 12,
                padding: '20px 24px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 40, marginBottom: 12 }}>📬</div>
              <p
                style={{
                  color: '#15803D',
                  fontWeight: 600,
                  fontSize: 15,
                  marginBottom: 8,
                }}
              >
                Email Terkirim!
              </p>
              <p style={{ color: '#166534', fontSize: 14, lineHeight: 1.7 }}>
                {message}
              </p>
              <p style={{ color: '#6b7268', fontSize: 13, marginTop: 12 }}>
                Periksa folder <strong>Spam</strong> jika email tidak muncul dalam beberapa menit.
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
              <div className="form-group">
                <label>Alamat Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="contoh@email.com"
                  autoFocus
                />
              </div>
              <button
                className="btn"
                type="submit"
                style={{ width: '100%', marginBottom: 16 }}
                disabled={loading}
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
                    Mengirim...
                  </>
                ) : (
                  'Kirim Link Reset'
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <p
          style={{
            textAlign: 'center',
            marginTop: 20,
            fontSize: 14,
            color: '#6b7268',
          }}
        >
          Ingat password?{' '}
          <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Kembali ke Login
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
