const mongoose = require('mongoose');

const rewardSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  points_required: {
    type: Number,
    required: true,
    min: 0
  },
  reward_type: {
    type: String,
    required: true,
    enum: ['badge', 'discount', 'gift-card', 'time-off', 'recognition', 'prize', 'other']
  },
  value: {
    type: String // e.g., "$50 gift card", "1 day off"
  },
  image_url: {
    type: String
  },
  is_active: {
    type: Boolean,
    default: true
  },
  stock_quantity: {
    type: Number,
    default: -1 // -1 means unlimited
  },
  redeemed_count: {
    type: Number,
    default: 0
  },
  expiry_date: {
    type: Date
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

// Index for efficient queries
rewardSchema.index({ is_active: 1, points_required: 1 });

// Prevent model overwrite error during hot-reloads
module.exports = mongoose.models.Reward || mongoose.model('Reward', rewardSchema);
