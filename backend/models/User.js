const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  role: {
    type: String,
    enum: ['athlete', 'coach', 'admin'],
    default: 'athlete',
  },
  sport: {
    type: String,
    default: 'General fitness',
  },
  age: {
    type: Number,
    default: 25,
  },
  experienceLevel: {
    type: String,
    default: 'Intermediate',
  },
  goals: {
    type: String,
    default: 'Improve form and consistency',
  },
  injuryHistory: {
    type: String,
    default: 'No major concerns',
  },
}, { timestamps: true });

userSchema.pre('save', async function handlePasswordHash(next) {
  if (!this.isModified('password')) {
    return next();
  }

  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
