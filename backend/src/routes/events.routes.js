const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const events = require('../controllers/events.controller');
const upload = require('../middleware/upload');

router.get('/', events.getAll);
router.get('/:slug', events.getBySlug);
router.post('/', requireAdmin, upload.single('image'), events.create);
router.put('/:id', requireAdmin, upload.single('image'), events.update);
router.delete('/:id', requireAdmin, events.remove);

module.exports = router;
