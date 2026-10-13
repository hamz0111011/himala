const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const news = require('../controllers/news.controller');
const upload = require('../middleware/upload');

router.get('/', news.getAll);
router.get('/:slug', news.getBySlug);
router.post('/', requireAdmin, upload.single('image'), news.create);
router.put('/:id', requireAdmin, upload.single('image'), news.update);
router.delete('/:id', requireAdmin, news.remove);

module.exports = router;
