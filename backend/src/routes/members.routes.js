const express = require('express');
const router = express.Router();
const { requireAdmin, requireMember } = require('../middleware/auth');
const members = require('../controllers/members.controller');
const upload = require('../middleware/upload');
const { registerLimiter } = require('../middleware/rateLimiter');

router.get('/public', members.getPublicMembers);
router.get('/me', requireMember, members.getMe);
// Daftar akun baru oleh calon anggota (publik) — rate limit maks 10 / 15 menit per IP
router.post('/register', registerLimiter, members.register);
router.get('/', requireAdmin, members.getAll);
// Buat akun anggota baru (admin): rate-limit maks 10 akun / 15 menit per IP
router.post('/', requireAdmin, registerLimiter, upload.single('photo'), members.create);
router.put('/:id', requireAdmin, upload.single('photo'), members.update);
router.delete('/:id', requireAdmin, members.remove);

module.exports = router;
