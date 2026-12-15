const rateLimit = require('express-rate-limit');

// ─── Rate Limiter: Pendaftaran Anggota (Admin create member) ─────────────────
// Membatasi: maks 10 akun baru per IP per 15 menit
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 menit
  max: 10,
  standardHeaders: true,      // Kirim header RateLimit-* sesuai RFC 6585
  legacyHeaders: false,
  message: {
    message: 'Terlalu banyak permintaan pendaftaran dari IP ini. Coba lagi 15 menit kemudian.',
  },
  handler: (req, res, next, options) => {
    console.warn(`[RATE LIMIT] Register blocked: IP=${req.ip}, path=${req.path}`);
    res.status(429).json(options.message);
  },
});

// ─── Rate Limiter: Login Anggota ──────────────────────────────────────────────
// Membatasi: maks 10 percobaan login per IP per 15 menit
const memberLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Terlalu banyak percobaan login. Coba lagi 15 menit kemudian.',
  },
  handler: (req, res, next, options) => {
    console.warn(`[RATE LIMIT] Member login blocked: IP=${req.ip}, path=${req.path}`);
    res.status(429).json(options.message);
  },
});

// ─── Rate Limiter: Login Admin ────────────────────────────────────────────────
// Membatasi: maks 5 percobaan login admin per IP per 15 menit (lebih ketat)
const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Terlalu banyak percobaan login admin. Coba lagi 15 menit kemudian.',
  },
  handler: (req, res, next, options) => {
    console.warn(`[RATE LIMIT] Admin login blocked: IP=${req.ip}, path=${req.path}`);
    res.status(429).json(options.message);
  },
});

// ─── Rate Limiter: Lupa Password ─────────────────────────────────────────────
// Membatasi: maks 5 permintaan reset per IP per 60 menit
const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,  // 60 menit
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Terlalu banyak permintaan reset password. Coba lagi 1 jam kemudian.',
  },
  handler: (req, res, next, options) => {
    console.warn(`[RATE LIMIT] Forgot password blocked: IP=${req.ip}, path=${req.path}`);
    res.status(429).json(options.message);
  },
});

module.exports = {
  registerLimiter,
  memberLoginLimiter,
  adminLoginLimiter,
  forgotPasswordLimiter,
};
