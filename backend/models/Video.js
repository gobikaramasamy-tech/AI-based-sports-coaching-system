const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  filename: {
    type: String,
    required: true,
  },
  originalName: {
    type: String,
    required: true,
  },
  path: {
    type: String,
    required: true,
  },
  mimeType: {
    type: String,
    required: true,
  },
  size: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['uploaded', 'analyzed'],
    default: 'uploaded',
  },
}, { timestamps: true });

module.exports = mongoose.model('Video', videoSchema);
