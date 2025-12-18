// User Model - Database schema for user accounts
const mongoose = require('mongoose'); // MongoDB ODM
const bcrypt = require('bcryptjs'); // Password hashing library

// User schema definition - defines structure of user documents in MongoDB
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 4
  },
  role: {
    type: String,
    enum: ['employee', 'admin'],
    default: 'employee'
  },
  date_of_birth: {
    type: Date
  },
  age: {
    type: Number
  },
  theme: {
    type: String
  },
  designation: {
    type: String
  },
  state: {
    type: String
  },
  city: {
    type: String
  },
  reset_token: String,
  reset_token_expiry: Date,
  points: {
    type: Number,
    default: 0,
    min: 0
  },
  total_points_earned: {
    type: Number,
    default: 0,
    min: 0
  },
  badges: [{
    name: String,
    earned_at: {
      type: Date,
      default: Date.now
    }
  }],
  created_at: {
    type: Date,
    default: Date.now
  }
});

// Pre-save hook: Automatically hash password before saving to database
userSchema.pre('save', async function() {
  // Only hash password if it has been modified (or is new)
  if (!this.isModified('password')) {
    return;
  }
  
  try {
    // Hash the password with bcrypt (cost factor: 10 rounds)
    const hashedPassword = await bcrypt.hash(this.password, 10);
    this.password = hashedPassword;
  } catch (error) {
    throw error;
  }
});

// Export User model - Prevents model overwrite error during hot-reloads
module.exports = mongoose.models.User || mongoose.model('User', userSchema);
