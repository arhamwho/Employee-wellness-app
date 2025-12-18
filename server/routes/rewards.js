// Rewards Routes - Handle reward redemption and management
const express = require('express');
const router = express.Router(); // Create Express router
const Reward = require('../models/Reward'); // Reward model
const UserReward = require('../models/UserReward'); // User reward redemption model
const User = require('../models/User'); // User model
const auth = require('../middleware/auth'); // Authentication middleware
const mongoose = require('mongoose'); // MongoDB ODM

// GET /api/rewards - Get all available rewards with user's affordability status
router.get('/', auth, async (req, res) => {
  try {
    const { reward_type, min_points, max_points } = req.query;
    
    const query = { 
      is_active: true,
      $or: [
        { expiry_date: { $exists: false } },
        { expiry_date: { $gte: new Date() } }
      ]
    };
    
    if (reward_type) query.reward_type = reward_type;
    if (min_points) query.points_required = { ...query.points_required, $gte: parseInt(min_points, 10) };
    if (max_points) {
      query.points_required = { 
        ...query.points_required, 
        $lte: parseInt(max_points, 10) 
      };
    }
    
    const rewards = await Reward.find(query)
      .populate('created_by', 'name')
      .sort({ points_required: 1 });
    
    // Get user's current points
    const user = await User.findById(req.user.id);
    const userPoints = user.points || 0;
    
    const rewardsWithAvailability = rewards.map(reward => {
      const canAfford = userPoints >= reward.points_required;
      const remainingStock = reward.stock_quantity === -1 
        ? 'unlimited' 
        : Math.max(0, reward.stock_quantity - reward.redeemed_count);
      const inStock = reward.stock_quantity === -1 || remainingStock > 0;
      
      return {
        ...reward.toObject(),
        can_afford: canAfford,
        available: inStock,
        remaining_stock: remainingStock,
        created_by_name: reward.created_by?.name || 'Unknown'
      };
    });
    
    res.json({
      success: true,
      data: rewardsWithAvailability,
      user_points: userPoints
    });
  } catch (err) {
    console.error('Error fetching rewards:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch rewards' });
  }
});

// GET /api/rewards/my - Get user's redeemed rewards
router.get('/my', auth, async (req, res) => {
  try {
    const { status } = req.query;
    
    const query = { user_id: req.user.id };
    if (status) query.status = status;
    
    const userRewards = await UserReward.find(query)
      .populate('reward_id')
      .sort({ created_at: -1 });
    
    const formatted = userRewards.map(ur => ({
      ...ur.toObject(),
      title: ur.reward_id?.title,
      reward_type: ur.reward_id?.reward_type,
      value: ur.reward_id?.value,
      image_url: ur.reward_id?.image_url
    }));
    
    res.json({
      success: true,
      data: formatted
    });
  } catch (err) {
    console.error('Error fetching user rewards:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch rewards' });
  }
});

// GET /api/rewards/:id - Get reward details
router.get('/:id', auth, async (req, res) => {
  try {
    const reward = await Reward.findById(req.params.id);
    
    if (!reward || !reward.is_active) {
      return res.status(404).json({
        success: false,
        error: 'Reward not found'
      });
    }
    
    const user = await User.findById(req.user.id);
    const userPoints = user.points || 0;
    const canAfford = userPoints >= reward.points_required;
    const remainingStock = reward.stock_quantity === -1 
      ? 'unlimited' 
      : Math.max(0, reward.stock_quantity - reward.redeemed_count);
    const inStock = reward.stock_quantity === -1 || remainingStock > 0;
    
    res.json({
      success: true,
      data: {
        ...reward.toObject(),
        can_afford: canAfford,
        available: inStock,
        user_points: userPoints
      }
    });
  } catch (err) {
    console.error('Error fetching reward:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch reward' });
  }
});

// POST /api/rewards/:id/redeem - Redeem a reward
router.post('/:id/redeem', auth, async (req, res) => {
  console.log('🎁 POST /api/rewards/:id/redeem - Redeeming reward');
  console.log('   User ID:', req.user?.id);
  console.log('   Reward ID:', req.params.id);
  
  try {
    // Get reward
    const reward = await Reward.findById(req.params.id);
    
    if (!reward || !reward.is_active) {
      console.error('❌ Reward not found or inactive:', req.params.id);
      return res.status(404).json({
        success: false,
        error: 'Reward not found'
      });
    }
    
    // Check expiry
    if (reward.expiry_date && new Date(reward.expiry_date) < new Date()) {
      console.error('❌ Reward expired:', reward.expiry_date);
      return res.status(400).json({
        success: false,
        error: 'Reward has expired'
      });
    }
    
    // Check stock
    const remainingStock = reward.stock_quantity === -1 
      ? 'unlimited' 
      : Math.max(0, reward.stock_quantity - reward.redeemed_count);
    
    if (reward.stock_quantity !== -1 && remainingStock <= 0) {
      console.error('❌ Reward out of stock');
      return res.status(400).json({
        success: false,
        error: 'Reward is out of stock'
      });
    }
    
    // Check user points
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    if (user.points < reward.points_required) {
      console.error('❌ Insufficient points:', user.points, '<', reward.points_required);
      return res.status(400).json({
        success: false,
        error: `Insufficient points. You need ${reward.points_required} points but only have ${user.points}`
      });
    }
    
    // Check if already redeemed (for one-time rewards)
    const existing = await UserReward.findOne({
      user_id: req.user.id,
      reward_id: req.params.id,
      status: { $in: ['pending', 'redeemed'] }
    });
    
    if (existing) {
      console.error('❌ Reward already redeemed');
      return res.status(400).json({
        success: false,
        error: 'You have already redeemed this reward'
      });
    }
    
    // Deduct points
    await User.findByIdAndUpdate(
      req.user.id,
      { $inc: { points: -reward.points_required } }
    );
    
    // Create user reward record
    const userReward = new UserReward({
      user_id: req.user.id,
      reward_id: req.params.id,
      points_spent: reward.points_required,
      status: 'pending',
      expiry_date: reward.expiry_date || null
    });

    await userReward.save();
    
    // Update reward redeemed count
    await Reward.findByIdAndUpdate(
      req.params.id,
      { $inc: { redeemed_count: 1 } }
    );
    
    // Get updated user points
    const updatedUser = await User.findById(req.user.id);
    
    console.log('✅ Reward redeemed successfully');
    console.log('   Remaining points:', updatedUser.points);
    
    res.status(201).json({
      success: true,
      message: 'Reward redeemed successfully',
      data: {
        user_reward: userReward,
        remaining_points: updatedUser.points
      }
    });
  } catch (err) {
    console.error('❌ Error redeeming reward:', err.message);
    console.error('   Stack:', err.stack);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to redeem reward',
      message: err.message 
    });
  }
});

// POST /api/rewards - Create reward (Admin only)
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
      points_required,
      reward_type,
      value,
      image_url,
      stock_quantity,
      expiry_date
    } = req.body;
    
    if (!title || !description || points_required === undefined || !reward_type) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }
    
    const reward = new Reward({
      title,
      description,
      points_required: parseInt(points_required, 10),
      reward_type,
      value: value || null,
      image_url: image_url || null,
      stock_quantity: stock_quantity !== undefined ? parseInt(stock_quantity, 10) : -1,
      expiry_date: expiry_date ? new Date(expiry_date) : null,
      created_by: req.user.id
    });

    const savedReward = await reward.save();
    
    res.status(201).json({
      success: true,
      data: savedReward
    });
  } catch (err) {
    console.error('Error creating reward:', err);
    res.status(500).json({ success: false, error: 'Failed to create reward' });
  }
});

// PUT /api/rewards/:id - Update reward (Admin only)
router.put('/:id', auth, async (req, res) => {
  try {
    // Check if user is admin
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    
    const updateData = {};
    const allowedFields = ['title', 'description', 'points_required', 'reward_type', 'value', 'image_url', 'stock_quantity', 'expiry_date', 'is_active'];
    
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
    
    const reward = await Reward.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!reward) {
      return res.status(404).json({
        success: false,
        error: 'Reward not found'
      });
    }
    
    res.json({
      success: true,
      data: reward
    });
  } catch (err) {
    console.error('Error updating reward:', err);
    res.status(500).json({ success: false, error: 'Failed to update reward' });
  }
});

module.exports = router;
