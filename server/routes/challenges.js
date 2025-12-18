const express = require('express');
const router = express.Router();
const Challenge = require('../models/Challenge');
const ChallengeParticipant = require('../models/ChallengeParticipant');
const User = require('../models/User');
const auth = require('../middleware/auth');
const mongoose = require('mongoose');

// Helper to convert user ID to ObjectId
const toUserId = (id) => {
  try {
    return new mongoose.Types.ObjectId(id);
  } catch (err) {
    return id; // Fallback to string
  }
};

// GET /api/challenges - Get all active challenges
router.get('/', auth, async (req, res) => {
  try {
    const { type, active } = req.query;
    
    const query = { is_active: true };
    if (active !== 'false') {
      query.end_date = { $gte: new Date() };
    }
    if (type) {
      query.type = type;
    }
    
    const challenges = await Challenge.find(query)
      .populate('created_by', 'name')
      .sort({ created_at: -1 });

    // Get user's participation for each challenge
    const challengeIds = challenges.map(c => c._id);
    const userId = toUserId(req.user.id);
    
    const participations = await ChallengeParticipant.find({
      challenge_id: { $in: challengeIds },
      user_id: userId
    });

    const participationMap = {};
    participations.forEach(p => {
      participationMap[p.challenge_id.toString()] = p;
    });

    const formatted = challenges.map(challenge => {
      const participation = participationMap[challenge._id.toString()];
      return {
        id: challenge._id,
        title: challenge.title,
        description: challenge.description,
        type: challenge.type,
        target_value: challenge.target_value,
        unit: challenge.unit,
        start_date: challenge.start_date,
        end_date: challenge.end_date,
        points_reward: challenge.points_reward,
        is_active: challenge.is_active,
        created_by: {
          id: challenge.created_by?._id,
          name: challenge.created_by?.name || 'Unknown'
        },
        created_at: challenge.created_at,
        is_joined: !!participation,
        user_progress: participation?.progress || 0,
        user_completed: participation?.completed || false
      };
    });
    
    res.json({
      success: true,
      data: formatted
    });
  } catch (err) {
    console.error('Error fetching challenges:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch challenges' });
  }
});

// GET /api/challenges/my - Get user's challenges
router.get('/my', auth, async (req, res) => {
  try {
    const userId = toUserId(req.user.id);
    const participations = await ChallengeParticipant.find({ user_id: userId })
      .populate({
        path: 'challenge_id',
        populate: { path: 'created_by', select: 'name' }
      })
      .sort({ joined_at: -1 });

    const challenges = participations
      .filter(p => p.challenge_id)
      .map(p => ({
        id: p.challenge_id._id,
        title: p.challenge_id.title,
        description: p.challenge_id.description,
        type: p.challenge_id.type,
        target_value: p.challenge_id.target_value,
        unit: p.challenge_id.unit,
        start_date: p.challenge_id.start_date,
        end_date: p.challenge_id.end_date,
        points_reward: p.challenge_id.points_reward,
        is_active: p.challenge_id.is_active,
        created_by: {
          id: p.challenge_id.created_by?._id,
          name: p.challenge_id.created_by?.name || 'Unknown'
        },
        created_at: p.challenge_id.created_at,
        user_progress: p.progress || 0,
        user_completed: p.completed || false,
        joined_at: p.joined_at
      }));
    
    res.json({
      success: true,
      data: challenges
    });
  } catch (err) {
    console.error('Error fetching user challenges:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch challenges' });
  }
});

// GET /api/challenges/:id - Get challenge details
router.get('/:id', auth, async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id)
      .populate('created_by', 'name');
    
    if (!challenge) {
      return res.status(404).json({
        success: false,
        error: 'Challenge not found'
      });
    }
    
    // Get participants
    const participations = await ChallengeParticipant.find({ challenge_id: req.params.id })
      .populate('user_id', 'name email')
      .sort({ progress: -1, completed: -1 });

    // Check if user is participant
    const userId = toUserId(req.user.id);
    const userParticipation = participations.find(p => 
      p.user_id._id.toString() === userId.toString() || 
      p.user_id._id.toString() === req.user.id
    );
    
    res.json({
      success: true,
      data: {
        ...challenge.toObject(),
        is_joined: !!userParticipation,
        user_progress: userParticipation?.progress || 0,
        user_completed: userParticipation?.completed || false,
        participants: participations.map(p => ({
          user_id: p.user_id._id,
          name: p.user_id.name,
          email: p.user_id.email,
          progress: p.progress,
          completed: p.completed,
          joined_at: p.joined_at
        }))
      }
    });
  } catch (err) {
    console.error('Error fetching challenge:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch challenge' });
  }
});

// POST /api/challenges - Create challenge (Admin only)
router.post('/', auth, async (req, res) => {
  try {
    // Check if user is admin
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    
    const {
      title,
      description,
      type,
      target_value,
      unit,
      start_date,
      end_date,
      points_reward
    } = req.body;
    
    if (!title || !description || !type || !target_value || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }
    
    if (new Date(start_date) >= new Date(end_date)) {
      return res.status(400).json({
        success: false,
        error: 'End date must be after start date'
      });
    }
    
    const challenge = new Challenge({
      title,
      description,
      type,
      target_value,
      unit: unit || 'count',
      start_date,
      end_date,
      points_reward: points_reward || 100,
      created_by: req.user.id
    });

    const savedChallenge = await challenge.save();
    
    res.status(201).json({
      success: true,
      data: savedChallenge
    });
  } catch (err) {
    console.error('Error creating challenge:', err);
    res.status(500).json({ success: false, error: 'Failed to create challenge' });
  }
});

// POST /api/challenges/:id/join - Join a challenge
router.post('/:id/join', auth, async (req, res) => {
  try {
    // Check if challenge exists and is active
    const challenge = await Challenge.findById(req.params.id);
    
    if (!challenge) {
      return res.status(404).json({
        success: false,
        error: 'Challenge not found'
      });
    }

    if (!challenge.is_active || new Date(challenge.end_date) < new Date()) {
      return res.status(400).json({
        success: false,
        error: 'Challenge is not active'
      });
    }
    
    // Check if already joined
    const userId = toUserId(req.user.id);
    const existing = await ChallengeParticipant.findOne({
      challenge_id: req.params.id,
      user_id: userId
    });
    
    if (existing) {
      return res.status(400).json({
        success: false,
        error: 'Already joined this challenge'
      });
    }
    
    // Join challenge
    const participant = new ChallengeParticipant({
      challenge_id: req.params.id,
      user_id: userId,
      progress: 0,
      completed: false
    });

    await participant.save();
    
    res.json({
      success: true,
      message: 'Successfully joined challenge'
    });
  } catch (err) {
    console.error('Error joining challenge:', err);
    res.status(500).json({ success: false, error: 'Failed to join challenge' });
  }
});

// PUT /api/challenges/:id - Update challenge (Admin only)
router.put('/:id', auth, async (req, res) => {
  try {
    // Check if user is admin
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    
    const updateData = {};
    const allowedFields = ['title', 'description', 'type', 'target_value', 'unit', 'start_date', 'end_date', 'points_reward', 'is_active'];
    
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
    
    const challenge = await Challenge.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!challenge) {
      return res.status(404).json({
        success: false,
        error: 'Challenge not found'
      });
    }
    
    res.json({
      success: true,
      data: challenge
    });
  } catch (err) {
    console.error('Error updating challenge:', err);
    res.status(500).json({ success: false, error: 'Failed to update challenge' });
  }
});

module.exports = router;
