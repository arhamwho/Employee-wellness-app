const mongoose = require('mongoose');

const userRewardSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reward_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Reward',
    required: true
  },
  points_spent: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'redeemed', 'expired', 'cancelled'],
    default: 'pending'
  },
  redeemed_at: {
    type: Date
  },
  expiry_date: {
    type: Date
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
userRewardSchema.index({ user_id: 1, status: 1 });

module.exports = mongoose.model('UserReward', userRewardSchema);
