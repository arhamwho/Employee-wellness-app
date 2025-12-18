const mongoose = require('mongoose');

const reminderSettingsSchema = new mongoose.Schema({
  mood_popup_1: String, // Time format: "HH:MM:SS"
  mood_popup_2: String,
  water_interval_minutes: {
    type: Number,
    default: 60
  },
  posture_interval_minutes: {
    type: Number,
    default: 30
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ReminderSettings', reminderSettingsSchema);




