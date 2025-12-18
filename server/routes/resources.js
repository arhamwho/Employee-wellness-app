const express = require('express');
const router = express.Router();
const Resource = require('../models/Resource');
const User = require('../models/User');
const auth = require('../middleware/auth');

// GET /api/resources - Get all resources
router.get('/', auth, async (req, res) => {
  try {
    const { type, category, featured, search } = req.query;
    
    const query = { is_active: true };
    
    if (type) query.type = type;
    if (category) query.category = category;
    if (featured === 'true') query.is_featured = true;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    const resources = await Resource.find(query)
      .populate('created_by', 'name')
      .sort({ is_featured: -1, created_at: -1 });
    
    const formatted = resources.map(resource => ({
      ...resource.toObject(),
      created_by_name: resource.created_by?.name || 'Unknown'
    }));
    
    res.json({
      success: true,
      data: formatted
    });
  } catch (err) {
    console.error('Error fetching resources:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch resources' });
  }
});

// GET /api/resources/:id - Get resource details
router.get('/:id', auth, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate('created_by', 'name');
    
    if (!resource || !resource.is_active) {
      return res.status(404).json({
        success: false,
        error: 'Resource not found'
      });
    }
    
    // Increment view count
    resource.views_count += 1;
    await resource.save();
    
    res.json({
      success: true,
      data: {
        ...resource.toObject(),
        created_by_name: resource.created_by?.name || 'Unknown'
      }
    });
  } catch (err) {
    console.error('Error fetching resource:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch resource' });
  }
});

// POST /api/resources - Create resource (Admin only)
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
      category,
      content_url,
      thumbnail_url,
      duration,
      author,
      tags,
      is_featured
    } = req.body;
    
    if (!title || !description || !type || !category || !content_url) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }
    
    const resource = new Resource({
      title,
      description,
      type,
      category,
      content_url,
      thumbnail_url: thumbnail_url || null,
      duration: duration ? parseInt(duration, 10) : null,
      author: author || null,
      tags: Array.isArray(tags) ? tags : [],
      is_featured: is_featured === true,
      created_by: req.user.id
    });

    const savedResource = await resource.save();
    
    res.status(201).json({
      success: true,
      data: savedResource
    });
  } catch (err) {
    console.error('Error creating resource:', err);
    res.status(500).json({ success: false, error: 'Failed to create resource' });
  }
});

// PUT /api/resources/:id - Update resource (Admin only)
router.put('/:id', auth, async (req, res) => {
  try {
    // Check if user is admin
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    
    const updateData = {};
    const allowedFields = ['title', 'description', 'type', 'category', 'content_url', 'thumbnail_url', 'duration', 'author', 'tags', 'is_featured', 'is_active'];
    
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
    
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!resource) {
      return res.status(404).json({
        success: false,
        error: 'Resource not found'
      });
    }
    
    res.json({
      success: true,
      data: resource
    });
  } catch (err) {
    console.error('Error updating resource:', err);
    res.status(500).json({ success: false, error: 'Failed to update resource' });
  }
});

// DELETE /api/resources/:id - Delete resource (Admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if user is admin
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    
    const resource = await Resource.findByIdAndDelete(req.params.id);
    
    if (!resource) {
      return res.status(404).json({
        success: false,
        error: 'Resource not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Resource deleted successfully'
    });
  } catch (err) {
    console.error('Error deleting resource:', err);
    res.status(500).json({ success: false, error: 'Failed to delete resource' });
  }
});

module.exports = router;
