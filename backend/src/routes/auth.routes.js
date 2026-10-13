const express = require('express');
const router = express.Router();
const { login, memberLogin, forgotPassword, resetPassword } = require('../controllers/auth.controller');

router.post('/login', login);
router.post('/member-login', memberLogin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

module.exports = router;
