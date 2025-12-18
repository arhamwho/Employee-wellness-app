const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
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
    enum: ['article', 'video', 'podcast', 'guide', 'tool']
  },
  category: {
    type: String,
    required: true,
    enum: ['mental-health', 'physical-health', 'nutrition', 'fitness', 'stress-management', 'work-life-balance', 'general']
  },
  content_url: {
    type: String,
    required: true
  },
  thumbnail_url: {
    type: String
  },
  duration: {
    type: Number // in minutes
  },
  author: {
    type: String
  },
  tags: [{
    type: String
  }],
  is_featured: {
    type: Boolean,
    default: false
  },
  is_active: {
    type: Boolean,
    default: true
  },
  views_count: {
    type: Number,
    default: 0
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
resourceSchema.index({ is_active: 1, category: 1, type: 1 });

// Prevent model overwrite error during hot-reloads
module.exports = mongoose.models.Resource || mongoose.model('Resource', resourceSchema);
