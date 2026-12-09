const express = require('express');

const ctrl = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', protect, authorize('admin'), ctrl.getStats);

module.exports = router;