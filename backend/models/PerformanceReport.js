const mongoose = require('mongoose');

const performanceReportSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  videoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Video',
  },
  sessionType: {
    type: String,
    default: 'Training',
  },
  overallScore: {
    type: Number,
    required: true,
  },
  poseScore: {
    type: Number,
    required: true,
  },
  techniqueScore: {
    type: Number,
    required: true,
  },
  speed: {
    type: Number,
    required: true,
  },
  posture: {
    type: Number,
    required: true,
  },
  endurance: {
    type: Number,
    required: true,
  },
  recoveryScore: {
    type: Number,
    required: true,
  },
  injuryRisk: {
    type: Number,
    required: true,
  },
  aiFeedback: {
    type: String,
    required: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('PerformanceReport', performanceReportSchema);
