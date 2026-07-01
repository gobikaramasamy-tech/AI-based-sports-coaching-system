const express = require('express');
const { saveProgressReport, getProgressReports } = require('../controllers/progressController');

const router = express.Router();

router.post('/', saveProgressReport);
router.get('/', getProgressReports);

module.exports = router;
