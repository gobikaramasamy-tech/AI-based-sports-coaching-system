const PerformanceReport = require('../models/PerformanceReport');
const RecoveryStatus = require('../models/RecoveryStatus');
const Notification = require('../models/Notification');

exports.getDashboard = async (req, res, next) => {
  try {
    const reports = await PerformanceReport.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(6);
    const recoveries = await RecoveryStatus.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(4);
    const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(6);

    const latestReport = reports[0] || {};
    const overallScore = latestReport.overallScore || 0;
    const performanceMetrics = {
      poseScore: latestReport.poseScore || 0,
      techniqueScore: latestReport.techniqueScore || 0,
      speed: latestReport.speed || 0,
      posture: latestReport.posture || 0,
      endurance: latestReport.endurance || 0,
      recoveryScore: latestReport.recoveryScore || 0,
      injuryRisk: latestReport.injuryRisk || 0,
    };

    res.json({
      overallScore,
      trainingSessions: reports.length,
      performanceMetrics,
      recoveryStatus: recoveries[0] || null,
      progressHistory: reports.map((report) => ({
        id: report._id,
        sessionType: report.sessionType,
        overallScore: report.overallScore,
        createdAt: report.createdAt,
      })),
      notifications,
    });
  } catch (error) {
    next(error);
  }
};
