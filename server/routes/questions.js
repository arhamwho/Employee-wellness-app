const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Question = require('../models/Question');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Get all questions (GAD + PHQ) [admin only]
router.get('/', auth, async (req, res) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      console.error('❌ MongoDB not connected');
      return res.status(503).json({ 
        success: false,
        error: 'Database connection unavailable' 
      });
    }

    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied' });
    }

    const questions = await Question.find()
      .select('_id text is_active type')
      .sort({ created_at: 1 });

    const formatted = questions.map(q => ({
      id: q._id,
      text: q.text,
      is_active: q.is_active,
      type: q.type
    }));

    res.json(formatted);
  } catch (err) {
    console.error('❌ Error fetching questions:', err.message);
    console.error('   Stack:', err.stack);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch questions',
      message: err.message 
    });
  }
});

// Toggle question status (GAD or PHQ)
router.patch('/:id', auth, async (req, res) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      console.error('❌ MongoDB not connected');
      return res.status(503).json({ 
        success: false,
        error: 'Database connection unavailable' 
      });
    }

    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied' });
    }

    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ msg: 'Question not found' });
    }

    question.is_active = !question.is_active;
    await question.save();

    res.json({
      id: question._id,
      text: question.text,
      is_active: question.is_active,
      type: question.type
    });
  } catch (err) {
    console.error('❌ Error toggling question:', err.message);
    console.error('   Stack:', err.stack);
    res.status(500).json({ 
      success: false,
      error: 'Failed to toggle question',
      message: err.message 
    });
  }
});

// Get only active GAD or PHQ questions for employees
router.get('/active', auth, async (req, res) => {
  try {
    console.log('📋 Fetching active questions');
    console.log('   User ID:', req.user?.id);
    
    // Check MongoDB connection
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState !== 1) {
      console.error('❌ MongoDB not connected');
      return res.status(503).json({ 
        success: false,
        error: 'Database connection unavailable' 
      });
    }
    
    const questions = await Question.find({ is_active: true })
      .select('_id text is_active type')
      .sort({ created_at: 1 });

    const formatted = questions.map(q => ({
      id: q._id,
      text: q.text,
      is_active: q.is_active,
      type: q.type
    }));

    console.log(`   Found ${formatted.length} active questions`);
    
    res.json({
      success: true,
      data: formatted
    });
  } catch (err) {
    console.error('❌ Error fetching active questions:', err.message);
    console.error('   Stack:', err.stack);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch questions',
      message: err.message 
    });
  }
});

// Optional: Add a new question
router.post('/', auth, async (req, res) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      console.error('❌ MongoDB not connected');
      return res.status(503).json({ 
        success: false,
        error: 'Database connection unavailable' 
      });
    }

    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied' });
    }

    const { text, type } = req.body;

    if (!text || !type) {
      return res.status(400).json({ msg: 'Text and type are required' });
    }

    const question = new Question({
      text,
      type,
      is_active: true
    });

    await question.save();

    res.json({
      id: question._id,
      text: question.text,
      is_active: question.is_active,
      type: question.type
    });
  } catch (err) {
    console.error('❌ Error creating question:', err.message);
    console.error('   Stack:', err.stack);
    res.status(500).json({ 
      success: false,
      error: 'Failed to create question',
      message: err.message 
    });
  }
});

module.exports = router;
