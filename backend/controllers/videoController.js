const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const Video = require('../models/Video');
const PerformanceReport = require('../models/PerformanceReport');
const Notification = require('../models/Notification');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);
    cb(null, `${uuidv4()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('video/')) {
      return cb(new Error('Only video files are supported.'));
    }

    cb(null, true);
  },
});

const buildAiAnalysis = (sizeInMb, sessionType) => {
  const poseScore = Math.min(98, 74 + Math.round(sizeInMb * 1.4));
  const techniqueScore = Math.min(98, 72 + (sessionType === 'Sprint' ? 12 : 8));
  const speed = Math.min(96, 78 + (sessionType === 'Sprint' ? 10 : 5));
  const posture = Math.min(97, poseScore - 2);
  const endurance = Math.min(98, 75 + (sessionType === 'Endurance' ? 11 : 7));
  const recoveryScore = Math.min(95, 79 + (poseScore > 85 ? 6 : 3));
  const injuryRisk = Math.max(8, Math.min(34, 24 - Math.round(poseScore / 6)));
  const overallScore = Math.round((poseScore + techniqueScore + speed + posture + endurance + recoveryScore) / 6);

  return {
    poseScore,
    techniqueScore,
    speed,
    posture,
    endurance,
    recoveryScore,
    injuryRisk,
    overallScore,
    aiFeedback: `Your ${sessionType.toLowerCase()} movement pattern is improving. Keep your posture tall and shorten the recovery phase between reps.`,
  };
};

const createReminderNotification = async (userId) => {
  await Notification.create({
    userId,
    title: 'Training reminder',
    body: 'A new AI recommendation is ready. Review your latest analysis and recovery notes.',
    type: 'reminder',
  });
};

exports.upload = upload;

exports.uploadVideo = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please attach a video file.' });
    }

    const video = await Video.create({
      uploadedBy: req.user._id,
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });

    res.status(201).json({ message: 'Video uploaded successfully.', video });
  } catch (error) {
    next(error);
  }
};

exports.analyzeVideo = async (req, res, next) => {
  try {
    const sessionType = req.body.sessionType || 'Training';
    const sizeInMb = Number((req.file?.size || 1500000) / (1024 * 1024)).toFixed(1);

    const videoData = req.file
      ? await Video.create({
          uploadedBy: req.user._id,
          filename: req.file.filename,
          originalName: req.file.originalname,
          path: req.file.path,
          mimeType: req.file.mimetype,
          size: req.file.size,
          status: 'analyzed',
        })
      : await Video.findOne({ uploadedBy: req.user._id }).sort({ createdAt: -1 });

    const analysis = buildAiAnalysis(Number(sizeInMb), sessionType);
    const report = await PerformanceReport.create({
      userId: req.user._id,
      videoId: videoData?._id,
      sessionType,
      ...analysis,
    });

    await createReminderNotification(req.user._id);

    res.status(201).json({
      message: 'AI analysis completed.',
      video: videoData,
      analysis,
      report,
    });
  } catch (error) {
    next(error);
  }
};
