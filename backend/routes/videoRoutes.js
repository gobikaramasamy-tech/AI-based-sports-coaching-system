const express = require('express');
const { uploadVideo, analyzeVideo, upload } = require('../controllers/videoController');

const router = express.Router();

router.post('/upload', upload.single('video'), uploadVideo);
router.post('/analyze', upload.single('video'), analyzeVideo);

module.exports = router;
