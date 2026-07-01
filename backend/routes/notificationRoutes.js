const express = require('express');
const { getNotifications, markNotificationRead } = require('../controllers/notificationController');

const router = express.Router();

router.get('/', getNotifications);
router.put('/:id/read', markNotificationRead);

module.exports = router;
