// Activities Routes - Handle activity logging and points calculation
const express = require('express');
const router = express.Router(); // Create Express router
const Activity = require('../models/Activity'); // Activity model
const Challenge = require('../models/Challenge'); // Challenge model
const ChallengeParticipant = require('../models/ChallengeParticipant'); // Challenge participation model
const User = require('../models/User'); // User model
const auth = require('../middleware/auth'); // Authentication middleware
const mongoose = require('mongoose'); // MongoDB ODM

// TEST ROUTE - No auth required to verify route is working
router.get('/test', (req, res) => {
  console.log('✅ TEST ROUTE HIT: /api/activities/test');
  res.json({ 
    success: true,
    message: 'Activities route is working!',
    path: '/api/activities/test',
    timestamp: new Date().toISOString()
  });
});

// Points calculation map - Calculates points earned based on activity type and value
const POINTS_MAP = {
  steps: (value) => Math.floor(value / 1000) * 10, // 10 points per 1000 steps
  meditation: (value) => value * 5, // 5 points per minute
  water: (value) => value * 2, // 2 points per glass
  exercise: (value) => value * 3, // 3 points per minute
  sleep: (value) => value >= 7 ? 20 : 10, // 20 points for 7+ hours, 10 otherwise
  nutrition: (value) => value * 5, // 5 points per healthy meal
  yoga: (value) => value * 4, // 4 points per minute
  counseling: () => 50, // Fixed 50 points
  other: (value) => value * 1 // 1 point per unit
};

// POST /api/activities - Log an activity and award points
// Requires authentication - user must be logged in
router.post('/', auth, async (req, res) => {
  console.log('📝 POST /api/activities - Logging activity');
  console.log('   User ID:', req.user?.id);
  console.log('   Request body:', JSON.stringify(req.body, null, 2));
  
  // Check MongoDB connection
  if (mongoose.connection.readyState !== 1) {
    console.error('❌ MongoDB not connected');
    return res.status(503).json({ 
      success: false,
      error: 'Database connection unavailable' 
    });
  }

  // Validate authentication
  if (!req.user || !req.user.id) {
    console.error('❌ No user in request');
    return res.status(401).json({ 
      success: false,
      error: 'Authentication required' 
    });
  }

  try {
    const {
      challenge_id,
      activity_type,
      value,
      unit,
      description,
      date
    } = req.body;
    
    // Validate required fields
    if (!activity_type || value === undefined || value === null) {
      console.error('❌ Missing required fields:', { activity_type, value });
      return res.status(400).json({
        success: false,
        error: 'Activity type and value are required'
      });
    }

    // Validate activity_type enum
    const validActivityTypes = ['steps', 'meditation', 'water', 'exercise', 'sleep', 'nutrition', 'yoga', 'counseling', 'other'];
    if (!validActivityTypes.includes(activity_type)) {
      console.error('❌ Invalid activity_type:', activity_type);
      return res.status(400).json({
        success: false,
        error: `Invalid activity type. Must be one of: ${validActivityTypes.join(', ')}`
      });
    }
    
    // Convert and validate value
    const numValue = typeof value === 'string' ? parseFloat(value) : Number(value);
    if (isNaN(numValue) || numValue < 0) {
      console.error('❌ Invalid value:', value, 'parsed as:', numValue);
      return res.status(400).json({
        success: false,
        error: 'Value must be a positive number'
      });
    }
    
    // Calculate points
    const pointsEarned = POINTS_MAP[activity_type] 
      ? POINTS_MAP[activity_type](numValue)
      : numValue;
    
    console.log(`   Points calculated: ${pointsEarned} for ${activity_type} with value ${numValue}`);
    
    // Convert user ID to ObjectId if needed
    let userIdObjectId;
    try {
      userIdObjectId = mongoose.Types.ObjectId.isValid(req.user.id) 
        ? new mongoose.Types.ObjectId(req.user.id) 
        : req.user.id;
    } catch (idError) {
      console.error('❌ Invalid user ID format:', req.user.id);
      return res.status(400).json({ 
        success: false,
        error: 'Invalid user ID format' 
      });
    }

    // If challenge_id provided, verify user is part of challenge
    let challengeObjectId = null;
    if (challenge_id) {
      try {
        challengeObjectId = mongoose.Types.ObjectId.isValid(challenge_id)
          ? new mongoose.Types.ObjectId(challenge_id)
          : challenge_id;
      } catch (idError) {
        console.error('❌ Invalid challenge_id format:', challenge_id);
        return res.status(400).json({
          success: false,
          error: 'Invalid challenge_id format'
        });
      }

      const challenge = await Challenge.findById(challengeObjectId);
      if (!challenge) {
        console.error('❌ Challenge not found:', challengeObjectId);
        return res.status(404).json({
          success: false,
          error: 'Challenge not found'
        });
      }
      
      const participant = await ChallengeParticipant.findOne({
        challenge_id: challengeObjectId,
        user_id: userIdObjectId
      });
      
      if (!participant) {
        console.error('❌ User not part of challenge:', userIdObjectId, challengeObjectId);
        return res.status(403).json({
          success: false,
          error: 'You are not part of this challenge'
        });
      }
    }
    
    // Parse and validate date
    let activityDate;
    if (date) {
      activityDate = new Date(date);
      if (isNaN(activityDate.getTime())) {
        console.error('❌ Invalid date format:', date);
        return res.status(400).json({
          success: false,
          error: 'Invalid date format. Use ISO 8601 format (YYYY-MM-DD)'
        });
      }
    } else {
      activityDate = new Date();
    }

    // Create activity object with validated data
    const activityData = {
      user_id: userIdObjectId,
      activity_type,
      value: numValue,
      unit: unit || 'count',
      description: description || null,
      points_earned: pointsEarned,
      date: activityDate
    };

    // Add challenge_id only if provided and validated
    if (challengeObjectId) {
      activityData.challenge_id = challengeObjectId;
    }

    console.log('   Creating activity with data:', {
      user_id: activityData.user_id,
      activity_type: activityData.activity_type,
      value: activityData.value,
      challenge_id: activityData.challenge_id || 'none'
    });

    const activity = new Activity(activityData);

    console.log('   Saving activity...');
    const savedActivity = await activity.save();
    console.log('   Activity saved:', savedActivity._id);
    
    // Update user points
    console.log('   Updating user points...');
    await User.findByIdAndUpdate(
      userIdObjectId,
      { 
        $inc: { 
          points: pointsEarned, 
          total_points_earned: pointsEarned 
        } 
      }
    );
    console.log('   User points updated');
    
    // Update challenge progress if applicable
    if (challengeObjectId) {
      console.log('   Updating challenge progress...');
      await ChallengeParticipant.findOneAndUpdate(
        { challenge_id: challengeObjectId, user_id: userIdObjectId },
        { $inc: { progress: numValue } }
      );
      
      // Check if challenge is completed
      const updatedParticipant = await ChallengeParticipant.findOne({
        challenge_id: challengeObjectId,
        user_id: userIdObjectId
      });
      
      const challenge = await Challenge.findById(challengeObjectId);
      
      if (updatedParticipant && challenge) {
        if (updatedParticipant.progress >= challenge.target_value && !updatedParticipant.completed) {
          // Mark as completed and award bonus points
          const bonusPoints = challenge.points_reward;
          
          await ChallengeParticipant.findOneAndUpdate(
            { challenge_id: challengeObjectId, user_id: userIdObjectId },
            { 
              completed: true, 
              completed_at: new Date() 
            }
          );
          
          console.log('   Challenge completed! Awarding bonus points:', bonusPoints);
          await User.findByIdAndUpdate(
            userIdObjectId,
            { 
              $inc: { 
                points: bonusPoints, 
                total_points_earned: bonusPoints 
              } 
            }
          );
        }
      }
    }
    
    console.log('✅ Activity logged successfully');
    
    res.status(201).json({
      success: true,
      data: savedActivity,
      points_earned: pointsEarned
    });
  } catch (err) {
    console.error('❌ Error logging activity:', err.message);
    console.error('   Error name:', err.name);
    console.error('   Stack:', err.stack);
    
    // Provide more specific error messages
    let errorMessage = 'Failed to log activity';
    let statusCode = 500;

    if (err.name === 'ValidationError') {
      errorMessage = `Validation error: ${err.message}`;
      statusCode = 400;
    } else if (err.name === 'CastError') {
      errorMessage = `Invalid data format: ${err.message}`;
      statusCode = 400;
    } else if (err.message) {
      errorMessage = err.message;
    }

    res.status(statusCode).json({ 
      success: false, 
      error: errorMessage,
      message: err.message 
    });
  }
});

// GET /api/activities - Get user's activities
// TEMPORARY: Adding non-auth route for testing
router.get('/debug', (req, res) => {
  console.log('✅ DEBUG ROUTE HIT: /api/activities/debug');
  res.json({ 
    success: true,
    message: 'Activities route debug endpoint working!',
    path: '/api/activities/debug',
    timestamp: new Date().toISOString(),
    routerStack: router.stack ? router.stack.length : 0
  });
});

router.get('/', auth, async (req, res) => {
  try {
    console.log('📋 GET /api/activities - Fetching user activities');
    console.log('   User ID:', req.user?.id);
    console.log('   Query params:', req.query);
    
    // Validate user authentication
    if (!req.user || !req.user.id) {
      console.error('❌ No user in request');
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }
    
    // Convert user ID to ObjectId if needed
    let userId;
    try {
      userId = mongoose.Types.ObjectId.isValid(req.user.id) 
        ? new mongoose.Types.ObjectId(req.user.id) 
        : req.user.id;
    } catch (idError) {
      console.error('❌ Invalid user ID format:', req.user.id);
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format'
      });
    }
    
    const { challenge_id, activity_type, start_date, end_date, limit = 50 } = req.query;
    
    const query = { user_id: userId };
    
    if (challenge_id) {
      try {
        query.challenge_id = mongoose.Types.ObjectId.isValid(challenge_id)
          ? new mongoose.Types.ObjectId(challenge_id)
          : challenge_id;
      } catch (err) {
        console.error('❌ Invalid challenge_id format:', challenge_id);
        return res.status(400).json({
          success: false,
          error: 'Invalid challenge_id format'
        });
      }
    }
    
    if (activity_type) {
      query.activity_type = activity_type;
    }
    
    if (start_date || end_date) {
      query.date = {};
      if (start_date) {
        query.date.$gte = new Date(start_date);
      }
      if (end_date) {
        query.date.$lte = new Date(end_date);
      }
    }
    
    console.log('   MongoDB query:', JSON.stringify(query, null, 2));
    
    const activities = await Activity.find(query)
      .populate('challenge_id', 'title')
      .sort({ date: -1, created_at: -1 })
      .limit(parseInt(limit, 10));
    
    console.log(`   Found ${activities.length} activities`);
    
    const formatted = activities.map(activity => ({
      id: activity._id,
      user_id: activity.user_id,
      challenge_id: activity.challenge_id?._id || activity.challenge_id,
      challenge_title: activity.challenge_id?.title || null,
      activity_type: activity.activity_type,
      value: activity.value,
      unit: activity.unit,
      description: activity.description,
      points_earned: activity.points_earned,
      date: activity.date,
      created_at: activity.created_at
    }));
    
    res.json({
      success: true,
      data: formatted || []
    });
  } catch (err) {
    console.error('❌ Error fetching activities:', err.message);
    console.error('   Stack:', err.stack);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch activities',
      message: err.message 
    });
  }
});

// GET /api/activities/stats - Get activity statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    const matchQuery = { user_id: new mongoose.Types.ObjectId(req.user.id) };
    
    if (start_date || end_date) {
      matchQuery.date = {};
      if (start_date) matchQuery.date.$gte = new Date(start_date);
      if (end_date) matchQuery.date.$lte = new Date(end_date);
    }
    
    // Get stats by type
    const statsByType = await Activity.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$activity_type',
          count: { $sum: 1 },
          total_value: { $sum: '$value' },
          total_points: { $sum: '$points_earned' }
        }
      }
    ]);
    
    // Get total stats
    const totalStats = await Activity.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          total_activities: { $sum: 1 },
          total_points: { $sum: '$points_earned' }
        }
      }
    ]);
    
    // Get daily breakdown
    const dailyBreakdown = await Activity.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          count: { $sum: 1 },
          points: { $sum: '$points_earned' }
        }
      },
      { $sort: { _id: -1 } }
    ]);
    
    const dailyBreakdownMap = {};
    dailyBreakdown.forEach(row => {
      dailyBreakdownMap[row._id] = {
        count: row.count,
        points: row.points
      };
    });
    
    res.json({
      success: true,
      data: {
        total_activities: totalStats[0]?.total_activities || 0,
        total_points: totalStats[0]?.total_points || 0,
        by_type: statsByType.reduce((acc, row) => {
          acc[row._id] = {
            count: row.count,
            total_value: row.total_value,
            total_points: row.total_points
          };
          return acc;
        }, {}),
        daily_breakdown: dailyBreakdownMap
      }
    });
  } catch (err) {
    console.error('Error fetching activity stats:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch statistics' });
  }
});

module.exports = router;
