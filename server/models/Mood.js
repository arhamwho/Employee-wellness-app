const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema({
  label: {
    type: String,
    required: true,
    unique: true
  },
  mood: {
    type: String,
    required: true,
    unique: true
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Mood', moodSchema);




