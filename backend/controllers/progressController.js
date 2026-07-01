const PerformanceReport = require('../models/PerformanceReport');

exports.saveProgressReport = async (req, res, next) => {
  try {
    const report = await PerformanceReport.create({
      userId: req.user._id,
      sessionType: req.body.sessionType || 'Training',
      overallScore: req.body.overallScore,
      poseScore: req.body.poseScore,
      techniqueScore: req.body.techniqueScore,
      speed: req.body.speed,
      posture: req.body.posture,
      endurance: req.body.endurance,
      recoveryScore: req.body.recoveryScore,
      injuryRisk: req.body.injuryRisk,
      aiFeedback: req.body.aiFeedback || 'Progress report recorded.',
    });

    res.status(201).json({ message: 'Progress report saved.', report });
  } catch (error) {
    next(error);
  }
};

exports.getProgressReports = async (req, res, next) => {
  try {
    const reports = await PerformanceReport.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    next(error);
  }
};
