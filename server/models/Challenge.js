const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['steps', 'meditation', 'water', 'exercise', 'sleep', 'nutrition', 'other']
  },
  target_value: {
    type: Number,
    required: true,
    min: 1
  },
  unit: {
    type: String,
    default: 'count'
  },
  start_date: {
    type: Date,
    required: true
  },
  end_date: {
    type: Date,
    required: true
  },
  points_reward: {
    type: Number,
    default: 100,
    min: 0
  },
  is_active: {
    type: Boolean,
    default: true
  },
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

// Validate end_date is after start_date
challengeSchema.pre('validate', function(next) {
  if (typeof next === 'function') {
    if (this.end_date <= this.start_date) {
      next(new Error('End date must be after start date'));
    } else {
      next();
    }
  } else {
    // Fallback if next is not provided
    if (this.end_date <= this.start_date) {
      throw new Error('End date must be after start date');
    }
  }
});

// Prevent model overwrite error during hot-reloads
module.exports = mongoose.models.Challenge || mongoose.model('Challenge', challengeSchema);
