const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { toObjectId, handleMongoError } = require('../utils/helpers');

// GET /api/sessions - Get user's sessions
router.get('/', auth, async (req, res) => {
  try {
    let userId;
    try {
      userId = toObjectId(req.user.id);
    } catch (idErr) {
      return res.status(400).json({
        success: false,
        error: idErr.message || 'Invalid user ID'
      });
    }
    
    const { status, upcoming, past } = req.query;
    
    const query = { user_id: userId };
    
    if (status) {
      query.status = status;
    } else if (upcoming === 'true') {
      query.scheduled_date = { $gte: new Date() };
      query.status = 'scheduled';
    } else if (past === 'true') {
      query.scheduled_date = { $lt: new Date() };
    }
    
    const sessions = await Session.find(query)
      .sort({ scheduled_date: 1 })
      .lean();
    
    // Convert _id to id for frontend compatibility
    const formattedSessions = sessions.map(session => ({
      ...session,
      id: session._id.toString()
    }));
    
    res.json({
      success: true,
      data: formattedSessions
    });
  } catch (err) {
    console.error('Error fetching sessions:', err);
    const errorResponse = handleMongoError(err);
    res.status(errorResponse.status).json({ 
      success: false, 
      error: errorResponse.error
    });
  }
});

// GET /api/sessions/all - Get all sessions (Admin only)
router.get('/all', auth, async (req, res) => {
  try {
    // Check if user is admin
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    
    const { status, session_type, start_date, end_date } = req.query;
    
    const query = {};
    
    if (status) query.status = status;
    if (session_type) query.session_type = session_type;
    if (start_date || end_date) {
      query.scheduled_date = {};
      if (start_date) query.scheduled_date.$gte = new Date(start_date);
      if (end_date) query.scheduled_date.$lte = new Date(end_date);
    }
    
    const sessions = await Session.find(query)
      .populate('user_id', 'name email')
      .sort({ scheduled_date: 1 });
    
    const formatted = sessions.map(session => ({
      ...session.toObject(),
      user_name: session.user_id?.name,
      user_email: session.user_id?.email
    }));
    
    res.json({
      success: true,
      data: formatted
    });
  } catch (err) {
    console.error('Error fetching all sessions:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch sessions' });
  }
});

// GET /api/sessions/:id - Get session details
router.get('/:id', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate('user_id', 'name email');
    
    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }
    
    // Check if user owns the session or is admin
    const user = await User.findById(req.user.id);
    if (session.user_id._id.toString() !== req.user.id && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }
    
    res.json({
      success: true,
      data: {
        ...session.toObject(),
        user_name: session.user_id?.name,
        user_email: session.user_id?.email
      }
    });
  } catch (err) {
    console.error('Error fetching session:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch session' });
  }
});

// POST /api/sessions - Book a session
router.post('/', auth, async (req, res) => {
  try {
    const {
      session_type,
      title,
      description,
      instructor,
      scheduled_date,
      duration,
      location
    } = req.body;
    
    // Validate required fields
    if (!session_type || !title || !instructor || !scheduled_date || !duration || !location) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields. Please fill all required fields.'
      });
    }
    
    // Validate session_type
    const validTypes = ['yoga', 'counseling', 'meditation', 'fitness', 'nutrition', 'wellness-coaching'];
    if (!validTypes.includes(session_type)) {
      return res.status(400).json({
        success: false,
        error: `Invalid session type. Must be one of: ${validTypes.join(', ')}`
      });
    }
    
    // Parse and validate date
    let scheduledDate;
    try {
      scheduledDate = new Date(scheduled_date);
      if (isNaN(scheduledDate.getTime())) {
        throw new Error('Invalid date format');
      }
    } catch (dateErr) {
      return res.status(400).json({
        success: false,
        error: 'Invalid date format'
      });
    }
    
    // Validate date is not in past
    if (scheduledDate < new Date()) {
      return res.status(400).json({
        success: false,
        error: 'Cannot book sessions in the past'
      });
    }
    
    // Validate duration
    const durationNum = parseInt(duration, 10);
    if (isNaN(durationNum) || durationNum < 1) {
      return res.status(400).json({
        success: false,
        error: 'Duration must be a positive number'
      });
    }
    
    // Convert user_id to ObjectId
    let userId;
    try {
      userId = toObjectId(req.user.id);
    } catch (idErr) {
      return res.status(400).json({
        success: false,
        error: idErr.message || 'Invalid user ID'
      });
    }
    
    // Check for conflicting sessions
    const durationMs = durationNum * 60 * 1000;
    const startTime = new Date(scheduledDate.getTime() - durationMs);
    const endTime = new Date(scheduledDate.getTime() + durationMs);
    
    try {
      const conflicting = await Session.findOne({
        user_id: userId,
        scheduled_date: {
          $gte: startTime,
          $lte: endTime
        },
        status: 'scheduled'
      });
      
      if (conflicting) {
        return res.status(400).json({
          success: false,
          error: 'You have a conflicting session at this time'
        });
      }
    } catch (conflictErr) {
      console.error('Error checking conflicts:', conflictErr);
      // Continue anyway, but log the error
    }
    
    // Create session
    const session = new Session({
      user_id: userId,
      session_type,
      title: title.trim(),
      description: description ? description.trim() : null,
      instructor: instructor.trim(),
      scheduled_date: scheduledDate,
      duration: durationNum,
      location: location.trim(),
      status: 'scheduled'
    });

    const savedSession = await session.save();
    
    res.status(201).json({
      success: true,
      data: savedSession
    });
  } catch (err) {
    console.error('Error booking session:', err);
    console.error('Error details:', JSON.stringify(err, null, 2));
    
    const errorResponse = handleMongoError(err);
    res.status(errorResponse.status).json({ 
      success: false, 
      error: errorResponse.error
    });
  }
});

// PUT /api/sessions/:id - Update session
router.put('/:id', auth, async (req, res) => {
  try {
    // Check if session exists and user has permission
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }
    
    const user = await User.findById(req.user.id);
    const isAdmin = user.role === 'admin';
    const isOwner = session.user_id.toString() === req.user.id;
    
    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }
    
    const updateData = {};
    const allowedFields = ['title', 'description', 'instructor', 'scheduled_date', 'duration', 'location', 'status', 'notes', 'rating', 'feedback'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });
    
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update'
      });
    }
    
    updateData.updated_at = new Date();
    
    const updatedSession = await Session.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      data: updatedSession
    });
  } catch (err) {
    console.error('Error updating session:', err);
    res.status(500).json({ success: false, error: 'Failed to update session' });
  }
});

// DELETE /api/sessions/:id - Cancel session
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if session exists and user has permission
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found'
      });
    }
    
    const user = await User.findById(req.user.id);
    const isAdmin = user.role === 'admin';
    const isOwner = session.user_id.toString() === req.user.id;
    
    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }
    
    if (session.status === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Cannot cancel completed session'
      });
    }
    
    await Session.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled', updated_at: new Date() }
    );
    
    res.json({
      success: true,
      message: 'Session cancelled successfully'
    });
  } catch (err) {
    console.error('Error cancelling session:', err);
    res.status(500).json({ success: false, error: 'Failed to cancel session' });
  }
});

module.exports = router;
