const express = require('express');
const router = express.Router();
const { requireAdmin, requireMember } = require('../middleware/auth');
const members = require('../controllers/members.controller');
const upload = require('../middleware/upload');

router.get('/public', members.getPublicMembers);
router.get('/me', requireMember, members.getMe);
router.get('/', requireAdmin, members.getAll);
router.post('/', requireAdmin, upload.single('photo'), members.create);
router.put('/:id', requireAdmin, upload.single('photo'), members.update);
router.delete('/:id', requireAdmin, members.remove);

module.exports = router;
