const express = require('express');
const { createRecoveryStatus, getRecoveryStatus } = require('../controllers/recoveryController');

const router = express.Router();

router.post('/', createRecoveryStatus);
router.get('/', getRecoveryStatus);

module.exports = router;
