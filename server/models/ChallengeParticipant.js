const mongoose = require('mongoose');

const challengeParticipantSchema = new mongoose.Schema({
  challenge_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Challenge',
    required: true
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  progress: {
    type: Number,
    default: 0,
    min: 0
  },
  completed: {
    type: Boolean,
    default: false
  },
  completed_at: {
    type: Date
  },
  joined_at: {
    type: Date,
    default: Date.now
  }
});

// Ensure unique combination of challenge and user
challengeParticipantSchema.index({ challenge_id: 1, user_id: 1 }, { unique: true });

module.exports = mongoose.model('ChallengeParticipant', challengeParticipantSchema);
