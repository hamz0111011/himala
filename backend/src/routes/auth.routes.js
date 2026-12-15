const express = require('express');
const router = express.Router();
const { login, memberLogin, forgotPassword, resetPassword } = require('../controllers/auth.controller');
const { adminLoginLimiter, memberLoginLimiter, forgotPasswordLimiter } = require('../middleware/rateLimiter');

// Login admin: maks 5 percobaan / 15 menit per IP
router.post('/login', adminLoginLimiter, login);

// Login anggota: maks 10 percobaan / 15 menit per IP
router.post('/member-login', memberLoginLimiter, memberLogin);

// Lupa password: maks 5 permintaan / 60 menit per IP
router.post('/forgot-password', forgotPasswordLimiter, forgotPassword);
router.post('/reset-password', resetPassword);

module.exports = router;
