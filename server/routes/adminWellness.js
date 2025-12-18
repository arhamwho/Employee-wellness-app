const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Activity = require('../models/Activity');
const Challenge = require('../models/Challenge');
const ChallengeParticipant = require('../models/ChallengeParticipant');
const Session = require('../models/Session');
const Resource = require('../models/Resource');
const UserReward = require('../models/UserReward');
const auth = require('../middleware/auth');

// Middleware to check admin role
const checkAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    next();
  } catch (err) {
    res.status(500).json({ success: false, error: 'Authorization check failed' });
  }
};

// GET /api/admin/wellness/participation - Track participation metrics
router.get('/participation', auth, checkAdmin, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    const dateFilter = {};
    if (start_date || end_date) {
      dateFilter.created_at = {};
      if (start_date) dateFilter.created_at.$gte = new Date(start_date);
      if (end_date) dateFilter.created_at.$lte = new Date(end_date);
    }
    
    // Challenge participation
    const totalChallenges = await Challenge.countDocuments(dateFilter);
    const activeChallenges = await Challenge.countDocuments({
      ...dateFilter,
      is_active: true,
      end_date: { $gte: new Date() }
    });
    
    const challengeParticipants = await ChallengeParticipant.distinct('user_id', {
      challenge_id: { $in: await Challenge.find(dateFilter).select('_id') }
    });
    
    // Activity participation
    const activityDateFilter = {};
    if (start_date || end_date) {
      activityDateFilter.date = {};
      if (start_date) activityDateFilter.date.$gte = new Date(start_date);
      if (end_date) activityDateFilter.date.$lte = new Date(end_date);
    }
    
    const totalActivities = await Activity.countDocuments(activityDateFilter);
    const uniqueActiveUsers = await Activity.distinct('user_id', activityDateFilter);
    
    const activitiesByType = await Activity.aggregate([
      { $match: activityDateFilter },
      {
        $group: {
          _id: '$activity_type',
          count: { $sum: 1 },
          total_points: { $sum: '$points_earned' }
        }
      },
      { $sort: { count: -1 } }
    ]);
    
    // Session bookings
    const sessionDateFilter = {};
    if (start_date || end_date) {
      sessionDateFilter.created_at = {};
      if (start_date) sessionDateFilter.created_at.$gte = new Date(start_date);
      if (end_date) sessionDateFilter.created_at.$lte = new Date(end_date);
    }
    
    const totalSessions = await Session.countDocuments(sessionDateFilter);
    const sessionsByType = await Session.aggregate([
      { $match: sessionDateFilter },
      {
        $group: {
          _id: '$session_type',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);
    
    // Resource views
    const resourceDateFilter = {};
    if (start_date || end_date) {
      resourceDateFilter.created_at = {};
      if (start_date) resourceDateFilter.created_at.$gte = new Date(start_date);
      if (end_date) resourceDateFilter.created_at.$lte = new Date(end_date);
    }
    
    const totalResources = await Resource.countDocuments(resourceDateFilter);
    const totalResourceViews = await Resource.aggregate([
      { $match: resourceDateFilter },
      {
        $group: {
          _id: null,
          total: { $sum: '$views_count' }
        }
      }
    ]);
    
    res.json({
      success: true,
      data: {
        challenges: {
          total: totalChallenges,
          active: activeChallenges,
          total_participants: challengeParticipants.length
        },
        activities: {
          total: totalActivities,
          active_users: uniqueActiveUsers.length,
          by_type: activitiesByType.map(row => ({
            activity_type: row._id,
            count: row.count,
            total_points: row.total_points
          }))
        },
        sessions: {
          total: totalSessions,
          by_type: sessionsByType.map(row => ({
            session_type: row._id,
            count: row.count
          }))
        },
        resources: {
          total: totalResources,
          total_views: totalResourceViews[0]?.total || 0
        }
      }
    });
  } catch (err) {
    console.error('Error fetching participation metrics:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch participation metrics' });
  }
});

// GET /api/admin/wellness/report - Generate wellness report
router.get('/report', auth, checkAdmin, async (req, res) => {
  try {
    const { start_date, end_date, format = 'json' } = req.query;
    
    const startDate = start_date ? new Date(start_date) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = end_date ? new Date(end_date) : new Date();
    
    // Overall statistics
    const totalEmployees = await User.countDocuments({ role: 'employee' });
    
    const activeEmployees = await Activity.distinct('user_id', {
      date: { $gte: startDate, $lte: endDate }
    });
    
    // Points distribution
    const employees = await User.find({ role: 'employee' })
      .select('total_points_earned');
    
    const pointsDistribution = {
      '0-100': 0,
      '101-500': 0,
      '501-1000': 0,
      '1001-5000': 0,
      '5000+': 0
    };
    
    employees.forEach(emp => {
      const points = emp.total_points_earned || 0;
      if (points <= 100) pointsDistribution['0-100']++;
      else if (points <= 500) pointsDistribution['101-500']++;
      else if (points <= 1000) pointsDistribution['501-1000']++;
      else if (points <= 5000) pointsDistribution['1001-5000']++;
      else pointsDistribution['5000+']++;
    });
    
    // Challenge completion rates
    const challenges = await Challenge.find({
      created_at: { $gte: startDate, $lte: endDate }
    });
    
    const challengeStats = await Promise.all(challenges.map(async (challenge) => {
      const participants = await ChallengeParticipant.find({ challenge_id: challenge._id });
      const completed = participants.filter(p => p.completed).length;
      
      return {
        title: challenge.title,
        type: challenge.type,
        total_participants: participants.length,
        completed: completed,
        completion_rate: participants.length > 0 
          ? ((completed / participants.length) * 100).toFixed(2)
          : '0.00'
      };
    }));
    
    // Activity trends
    const dailyActivity = await Activity.aggregate([
      {
        $match: {
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          count: { $sum: 1 },
          points: { $sum: '$points_earned' }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    const dailyBreakdown = {};
    dailyActivity.forEach(row => {
      dailyBreakdown[row._id] = {
        count: row.count,
        points: row.points
      };
    });
    
    // Session statistics
    const sessions = await Session.find({
      scheduled_date: { $gte: startDate, $lte: endDate }
    });
    
    const sessionStats = {
      total: sessions.length,
      completed: sessions.filter(s => s.status === 'completed').length,
      cancelled: sessions.filter(s => s.status === 'cancelled').length,
      no_show: sessions.filter(s => s.status === 'no-show').length
    };
    
    const sessionsByType = {};
    sessions.forEach(s => {
      sessionsByType[s.session_type] = (sessionsByType[s.session_type] || 0) + 1;
    });
    
    // Top performers
    const topPerformers = await User.find({ role: 'employee' })
      .select('name email total_points_earned points')
      .sort({ total_points_earned: -1 })
      .limit(10);
    
    const report = {
      period: {
        start_date: startDate,
        end_date: endDate
      },
      employees: {
        total: totalEmployees,
        active: activeEmployees.length,
        participation_rate: totalEmployees > 0 
          ? ((activeEmployees.length / totalEmployees) * 100).toFixed(2)
          : '0.00'
      },
      points_distribution: pointsDistribution,
      challenges: challengeStats,
      activities: {
        total: dailyActivity.reduce((sum, row) => sum + row.count, 0),
        daily_breakdown: dailyBreakdown
      },
      sessions: {
        ...sessionStats,
        by_type: sessionsByType
      },
      top_performers: topPerformers.map((user, index) => ({
        rank: index + 1,
        name: user.name,
        email: user.email,
        total_points: user.total_points_earned || 0,
        current_points: user.points || 0
      }))
    };
    
    if (format === 'pdf') {
      return res.status(501).json({
        success: false,
        error: 'PDF format not yet implemented'
      });
    }
    
    res.json({
      success: true,
      data: report
    });
  } catch (err) {
    console.error('Error generating wellness report:', err);
    res.status(500).json({ success: false, error: 'Failed to generate report' });
  }
});

// GET /api/admin/wellness/employee/:id - Get employee wellness details
router.get('/employee/:id', auth, checkAdmin, async (req, res) => {
  try {
    const employeeId = req.params.id;
    
    const user = await User.findById(employeeId).select('name email points total_points_earned badges');
    
    if (!user || user.role !== 'employee') {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }
    
    // Get activities
    const activities = await Activity.find({ user_id: employeeId })
      .sort({ date: -1 })
      .limit(50);
    
    // Get challenges
    const participations = await ChallengeParticipant.find({ user_id: employeeId })
      .populate('challenge_id');
    
    // Get sessions
    const sessions = await Session.find({ user_id: employeeId })
      .sort({ scheduled_date: -1 })
      .limit(20);
    
    // Get redeemed rewards
    const rewards = await UserReward.find({ user_id: employeeId })
      .populate('reward_id')
      .sort({ created_at: -1 });
    
    res.json({
      success: true,
      data: {
        employee: user,
        activities: {
          total: activities.length,
          recent: activities.slice(0, 10)
        },
        challenges: participations.map(p => ({
          title: p.challenge_id?.title,
          type: p.challenge_id?.type,
          progress: p.progress || 0,
          target: p.challenge_id?.target_value,
          completed: p.completed || false
        })),
        sessions: {
          total: sessions.length,
          recent: sessions.slice(0, 10)
        },
        rewards: rewards.map(ur => ({
          ...ur.toObject(),
          title: ur.reward_id?.title,
          reward_type: ur.reward_id?.reward_type,
          value: ur.reward_id?.value
        }))
      }
    });
  } catch (err) {
    console.error('Error fetching employee details:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch employee details' });
  }
});

module.exports = router;
