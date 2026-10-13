const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const settings = require('../controllers/settings.controller');

router.get('/', settings.getSettings);
router.put('/', requireAdmin, settings.updateSettings);

module.exports = router;
