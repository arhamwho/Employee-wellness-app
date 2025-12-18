// Authentication Routes - Handle user registration, login, password reset
const express = require('express');
const bcrypt = require('bcryptjs'); // Password hashing library
const jwt = require('jsonwebtoken'); // JSON Web Token for authentication
const User = require('../models/User'); // User database model
const authMiddleware = require('../middleware/auth'); // Authentication middleware
require('dotenv').config();

const router = express.Router(); // Create Express router
const crypto = require('crypto'); // Cryptographic functions for password reset tokens
const nodemailer = require('nodemailer'); // Email sending library

// Register a new user with extended fields (name, email, password, profile info)
router.post('/register', async (req, res) => {
  console.log('📝 Registration request received');
  console.log('   Request body:', JSON.stringify({ ...req.body, password: '***' }, null, 2));
  
  // Check MongoDB connection
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState !== 1) {
    console.error('❌ MongoDB not connected');
    return res.status(503).json({ 
      success: false,
      msg: 'Database connection unavailable' 
    });
  }

  const {
    name,
    email,
    password,
    role = 'employee',
    theme,
    designation,
    state,
    city,
    age,
    phone,
    ailments,
    height,
    weight,
    blood_group,
    date_of_birth
  } = req.body;

  // Validate required fields
  if (!name || !email || !password) {
    return res.status(400).json({ 
      success: false,
      msg: 'Name, email, and password are required' 
    });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ 
      success: false,
      msg: 'Invalid email format' 
    });
  }

  // Validate password length
  if (password.trim().length < 4) {
    return res.status(400).json({ 
      success: false,
      msg: 'Password must be at least 4 characters long' 
    });
  }

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    // Create new user (password will be hashed by pre-save hook)
    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password,
      role,
      theme,
      designation,
      state,
      city,
      age,
      phone,
      ailments,
      height,
      weight,
      blood_group,
      date_of_birth: date_of_birth ? new Date(date_of_birth) : null
    });

    await newUser.save();
    
    // Verify password was hashed (should not be plain text)
    const savedUser = await User.findById(newUser._id);
    const passwordIsHashed = savedUser.password && savedUser.password.length > 20 && savedUser.password.startsWith('$2');
    
    console.log('✅ User created successfully:', {
      id: newUser._id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      passwordHashed: passwordIsHashed
    });

    const token = jwt.sign(
      { id: newUser._id, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    console.log('✅ Token generated for new user');

    res.json({
      success: true,
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (err) {
    console.error('❌ Registration error:', err.message);
    console.error('   Error name:', err.name);
    console.error('   Stack:', err.stack);
    console.error('   Request body:', JSON.stringify(req.body, null, 2));
    
    // Provide more specific error messages
    let errorMessage = 'Registration failed';
    let statusCode = 500;

    if (err.name === 'ValidationError') {
      errorMessage = `Validation error: ${err.message}`;
      statusCode = 400;
    } else if (err.name === 'MongoServerError' && err.code === 11000) {
      errorMessage = 'Email already exists';
      statusCode = 400;
    } else if (err.message) {
      errorMessage = err.message;
    }

    res.status(statusCode).json({ 
      success: false,
      msg: errorMessage,
      error: errorMessage 
    });
  }
});

// Login route
router.post('/login', async (req, res) => {
  console.log('🔐 Login request received');
  console.log('   Email:', req.body?.email ? req.body.email : 'MISSING');
  console.log('   Password:', req.body?.password ? '***' : 'MISSING');
  console.log('   Request body keys:', Object.keys(req.body || {}));
  
  // Check MongoDB connection
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState !== 1) {
    console.error('❌ MongoDB not connected');
    return res.status(503).json({ 
      success: false,
      msg: 'Database connection unavailable' 
    });
  }

  const { email, password } = req.body;

  // Validate required fields
  if (!email || !password) {
    console.error('❌ Missing required fields:', { email: !!email, password: !!password });
    return res.status(400).json({ 
      success: false,
      msg: 'Email and password are required' 
    });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    console.error('❌ Invalid email format:', email);
    return res.status(400).json({ 
      success: false,
      msg: 'Invalid email format' 
    });
  }

  // Validate password is not empty and meets minimum length
  if (!password || password.trim().length === 0) {
    console.error('❌ Empty password provided');
    return res.status(400).json({ 
      success: false,
      msg: 'Password cannot be empty' 
    });
  }
  
  if (password.trim().length < 4) {
    console.error('❌ Password too short');
    return res.status(400).json({ 
      success: false,
      msg: 'Password must be at least 4 characters long' 
    });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      console.error('❌ User not found:', email.toLowerCase().trim());
      return res.status(400).json({ 
        success: false,
        msg: 'Invalid email or password',
        error: 'Invalid credentials'
      });
    }

    // Verify password format (should be bcrypt hash)
    if (!user.password || !user.password.startsWith('$2')) {
      console.error('❌ User password not properly hashed:', email.toLowerCase().trim());
      return res.status(500).json({ 
        success: false,
        msg: 'Account error. Please contact support.' 
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.error('❌ Password mismatch for user:', email.toLowerCase().trim());
      return res.status(400).json({ 
        success: false,
        msg: 'Invalid email or password',
        error: 'Invalid credentials'
      });
    }
    
    console.log('✅ Password verified successfully for user:', email.toLowerCase().trim());

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    console.log('✅ Login successful for user:', user.email);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error('❌ Login error:', err.message);
    console.error('   Error name:', err.name);
    console.error('   Stack:', err.stack);
    res.status(500).json({ 
      success: false,
      msg: 'Server error during login',
      error: err.message 
    });
  }
});

// Get current user
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('name email role date_of_birth designation phone height weight ailments points total_points_earned badges');

    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    res.json({
      name: user.name,
      email: user.email,
      role: user.role,
      date_of_birth: user.date_of_birth,
      designation: user.designation,
      phone: user.phone,
      height: user.height,
      weight: user.weight,
      ailments: user.ailments,
      points: user.points || 0,
      total_points_earned: user.total_points_earned || 0,
      badges: user.badges || []
    });
  } catch (err) {
    console.error('❌ Error fetching user profile:', err.message);
    res.status(500).json({ msg: 'Failed to fetch profile' });
  }
});

// Admin info route
router.get('/whoami', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('_id name email role');
    
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (err) {
    console.error('❌ Error fetching user info:', err.message);
    res.status(500).json({ msg: 'Failed to fetch user info' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ msg: 'Email not found' });
    }

    const token = crypto.randomBytes(20).toString('hex');
    const expires = new Date(Date.now() + 3600000); // 1 hour

    user.reset_token = token;
    user.reset_token_expiry = expires;
    await user.save();

    const resetURL = `https://employee-wellness.netlify.app/reset-password/${token}`;

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: '"Wellness App" <noreply@wellness.com>',
      to: email,
      subject: 'Reset your password',
      html: `<p>Click <a href="${resetURL}">here</a> to reset your password. This link will expire in 1 hour.</p>`
    };

    await transporter.sendMail(mailOptions);
    res.json({ msg: 'Reset link sent to email.' });
  } catch (err) {
    console.error('❌ Forgot password error:', err.message);
    res.status(500).json({ msg: 'Internal server error' });
  }
});

router.post('/reset-password/:token', async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  try {
    const user = await User.findOne({
      reset_token: token,
      reset_token_expiry: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ msg: 'Token is invalid or expired' });
    }

    user.password = newPassword; // Will be hashed by pre-save hook
    user.reset_token = undefined;
    user.reset_token_expiry = undefined;
    await user.save();

    res.json({ msg: 'Password has been reset successfully' });
  } catch (err) {
    console.error('❌ Reset password error:', err.message);
    res.status(500).json({ msg: 'Internal server error' });
  }
});

// Update editable profile fields
router.put('/update-profile', authMiddleware, async (req, res) => {
  const {
    designation,
    phone,
    height,
    weight,
    ailments
  } = req.body;

  const userId = req.user.id;

  try {
    const updateData = {};
    if (designation !== undefined) updateData.designation = designation;
    if (phone !== undefined) updateData.phone = phone;
    if (height !== undefined) updateData.height = height;
    if (weight !== undefined) updateData.weight = weight;
    if (ailments !== undefined) updateData.ailments = ailments;

    await User.findByIdAndUpdate(userId, updateData);

    res.json({ msg: 'Profile updated successfully' });
  } catch (err) {
    console.error('Update profile error:', err.message);
    res.status(500).json({ msg: 'Server error while updating profile' });
  }
});

module.exports = router;
