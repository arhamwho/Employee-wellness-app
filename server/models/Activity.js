const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  challenge_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Challenge'
  },
  activity_type: {
    type: String,
    required: true,
    enum: ['steps', 'meditation', 'water', 'exercise', 'sleep', 'nutrition', 'yoga', 'counseling', 'other']
  },
  value: {
    type: Number,
    required: true,
    min: 0
  },
  unit: {
    type: String,
    default: 'count'
  },
  description: {
    type: String
  },
  points_earned: {
    type: Number,
    default: 0,
    min: 0
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
activitySchema.index({ user_id: 1, date: -1 });
activitySchema.index({ challenge_id: 1, user_id: 1 });

// Prevent model overwrite error during hot-reloads
module.exports = mongoose.models.Activity || mongoose.model('Activity', activitySchema);
