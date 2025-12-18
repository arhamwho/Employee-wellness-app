const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  session_type: {
    type: String,
    required: true,
    enum: ['yoga', 'counseling', 'meditation', 'fitness', 'nutrition', 'wellness-coaching']
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String
  },
  instructor: {
    type: String,
    required: true
  },
  scheduled_date: {
    type: Date,
    required: true
  },
  duration: {
    type: Number,
    required: true,
    default: 60,
    min: 1 // in minutes
  },
  location: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled', 'no-show'],
    default: 'scheduled'
  },
  notes: {
    type: String
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  feedback: {
    type: String
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
sessionSchema.index({ user_id: 1, scheduled_date: 1 });
sessionSchema.index({ status: 1, scheduled_date: 1 });

// Update updated_at before saving
sessionSchema.pre('save', function(next) {
  // Only update if next is provided (Mongoose callback pattern)
  if (typeof next === 'function') {
    try {
      this.updated_at = Date.now();
      next();
    } catch (error) {
      next(error);
    }
  } else {
    // Fallback if next is not provided
    this.updated_at = Date.now();
  }
});

// Prevent model overwrite error during hot-reloads
module.exports = mongoose.models.Session || mongoose.model('Session', sessionSchema);
