const express = require('express');

const ctrl = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, ctrl.getMyNotifications);
router.patch('/read', protect, ctrl.markAllRead);

module.exports = router;