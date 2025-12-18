const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Activity = require('../models/Activity');
const Challenge = require('../models/Challenge');
const ChallengeParticipant = require('../models/ChallengeParticipant');
const auth = require('../middleware/auth');
const mongoose = require('mongoose');

// Test endpoint to verify route is working
router.get('/test', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Leaderboard route is working!',
    timestamp: new Date().toISOString()
  });
});

// GET /api/leaderboard/points - Points leaderboard
router.get('/points', auth, async (req, res) => {
  try {
    console.log('📊 Leaderboard request:', { period: req.query.period, userId: req.user.id });
    
    const { period = 'all', limit = 100 } = req.query;
    
    if (period === 'all') {
      // All-time leaderboard based on total_points_earned
      const users = await User.find({ role: 'employee' })
        .select('name email total_points_earned points _id')
        .sort({ total_points_earned: -1 })
        .limit(parseInt(limit, 10))
        .lean();
      
      const leaderboard = users.map((user, index) => ({
        id: user._id.toString(),
        name: user.name || 'Unknown',
        email: user.email || '',
        points: user.total_points_earned || 0,
        current_points: user.points || 0,
        rank: index + 1
      }));
      
      // Find current user's rank
      let userRank = null;
      try {
        const currentUser = await User.findById(req.user.id).lean();
        if (currentUser) {
          const userTotalPoints = currentUser.total_points_earned || 0;
          const usersAhead = await User.countDocuments({
            role: 'employee',
            total_points_earned: { $gt: userTotalPoints }
          });
          userRank = usersAhead + 1;
        }
      } catch (userRankErr) {
        console.error('Error calculating user rank:', userRankErr);
      }
      
      console.log('✅ All-time leaderboard:', { count: leaderboard.length, userRank });
      
      res.json({
        success: true,
        data: {
          leaderboard: leaderboard || [],
          user_rank: userRank,
          period
        }
      });
    } else {
      // Period-based leaderboard
      let dateFilter = {};
      if (period === 'week') {
        dateFilter = { date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } };
      } else if (period === 'month') {
        dateFilter = { date: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } };
      }
      
      const periodActivities = await Activity.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: '$user_id',
            period_points: { $sum: '$points_earned' }
          }
        },
        { $sort: { period_points: -1 } },
        { $limit: parseInt(limit, 10) }
      ]);
      
      const userIds = periodActivities.map(a => a._id);
      const users = await User.find({ _id: { $in: userIds } })
        .select('name email _id');
      
      const userMap = {};
      users.forEach(u => { userMap[u._id.toString()] = u; });
      
      const leaderboard = periodActivities.map((entry, index) => {
        const user = userMap[entry._id.toString()];
        return {
          id: entry._id.toString(),
          name: user?.name || 'Unknown',
          email: user?.email || '',
          points: entry.period_points || 0,
          period_points: entry.period_points || 0,
          rank: index + 1
        };
      });
      
      // Find current user's period rank
      let userRank = null;
      try {
        const userPeriodActivity = await Activity.aggregate([
          { 
            $match: { 
              ...dateFilter,
              user_id: new mongoose.Types.ObjectId(req.user.id)
            } 
          },
          {
            $group: {
              _id: null,
              period_points: { $sum: '$points_earned' }
            }
          }
        ]);
        
        const userPeriodPoints = userPeriodActivity[0]?.period_points || 0;
        
        const usersAhead = await Activity.aggregate([
          { $match: dateFilter },
          {
            $group: {
              _id: '$user_id',
              period_points: { $sum: '$points_earned' }
            }
          },
          {
            $match: { period_points: { $gt: userPeriodPoints } }
          },
          { $count: 'count' }
        ]);
        
        userRank = usersAhead[0]?.count ? usersAhead[0].count + 1 : null;
      } catch (userRankErr) {
        console.error('Error calculating user period rank:', userRankErr);
      }
      
      console.log('✅ Period leaderboard:', { period, count: leaderboard.length, userRank });
      
      res.json({
        success: true,
        data: {
          leaderboard: leaderboard || [],
          user_rank: userRank,
          period
        }
      });
    }
  } catch (err) {
    console.error('❌ Error fetching points leaderboard:', err);
    console.error('Error stack:', err.stack);
    res.status(500).json({ 
      success: false, 
      error: err.message || 'Failed to fetch leaderboard',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
  }
});

// GET /api/leaderboard/challenge/:id - Challenge leaderboard
router.get('/challenge/:id', auth, async (req, res) => {
  try {
    // Get challenge details
    const challenge = await Challenge.findById(req.params.id);
    
    if (!challenge) {
      return res.status(404).json({
        success: false,
        error: 'Challenge not found'
      });
    }
    
    // Get participants sorted by progress
    const participations = await ChallengeParticipant.find({ challenge_id: req.params.id })
      .populate('user_id', 'name email')
      .sort({ completed: -1, progress: -1 });
    
    const leaderboard = participations.map((participant, index) => ({
      rank: index + 1,
      user: {
        id: participant.user_id._id,
        name: participant.user_id.name,
        email: participant.user_id.email
      },
      progress: participant.progress || 0,
      target: challenge.target_value,
      percentage: Math.min(100, ((participant.progress || 0) / challenge.target_value) * 100),
      completed: participant.completed || false,
      joined_at: participant.joined_at
    }));
    
    res.json({
      success: true,
      data: {
        challenge: {
          title: challenge.title,
          type: challenge.type,
          target_value: challenge.target_value,
          unit: challenge.unit
        },
        leaderboard
      }
    });
  } catch (err) {
    console.error('Error fetching challenge leaderboard:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch leaderboard' });
  }
});

// GET /api/leaderboard/activities - Activity count leaderboard
router.get('/activities', auth, async (req, res) => {
  try {
    const { activity_type, period = 'all', limit = 100 } = req.query;
    
    let dateFilter = {};
    if (period === 'week') {
      dateFilter = { date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } };
    } else if (period === 'month') {
      dateFilter = { date: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } };
    }
    
    if (activity_type) {
      dateFilter.activity_type = activity_type;
    }
    
    const activityStats = await Activity.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$user_id',
          count: { $sum: 1 },
          total_value: { $sum: '$value' },
          total_points: { $sum: '$points_earned' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: parseInt(limit, 10) }
    ]);
    
    const userIds = activityStats.map(a => a._id);
    const users = await User.find({ _id: { $in: userIds } })
      .select('name email');
    
    const userMap = {};
    users.forEach(u => { userMap[u._id.toString()] = u; });
    
    const leaderboard = activityStats.map((entry, index) => {
      const user = userMap[entry._id.toString()];
      return {
        id: entry._id.toString(),
        user_id: entry._id.toString(),
        name: user?.name || 'Unknown',
        email: user?.email || '',
        count: entry.count || 0,
        total_value: entry.total_value || 0,
        total_points: entry.total_points || 0,
        rank: index + 1
      };
    });
    
    res.json({
      success: true,
      data: {
        leaderboard: leaderboard || [],
        period,
        activity_type: activity_type || 'all'
      }
    });
  } catch (err) {
    console.error('Error fetching activity leaderboard:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch leaderboard' });
  }
});

module.exports = router;
