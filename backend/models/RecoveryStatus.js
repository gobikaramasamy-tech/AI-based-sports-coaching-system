const mongoose = require('mongoose');

const recoverySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  sleepHours: {
    type: Number,
    required: true,
  },
  hydration: {
    type: Number,
    required: true,
  },
  fatigue: {
    type: Number,
    required: true,
  },
  mood: {
    type: String,
    default: 'Balanced',
  },
  recommendations: {
    type: [String],
    default: [],
  },
  notes: {
    type: String,
    default: '',
  },
}, { timestamps: true });

module.exports = mongoose.model('RecoveryStatus', recoverySchema);
