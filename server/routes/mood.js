const express = require('express');
const router = express.Router();
const Mood = require('../models/Mood');
const MoodEntry = require('../models/MoodEntry');
const authenticateToken = require('../middleware/auth');

// POST /api/mood - Save a mood entry (emoji or label)
router.post('/', authenticateToken, async (req, res) => {
  const { mood } = req.body;
  const userId = req.user.id;

  if (!mood || typeof mood !== 'string') {
    return res.status(400).json({ msg: 'Mood is required as emoji or label' });
  }

  try {
    // Try to find mood by label (case-insensitive) or by emoji
    let moodDoc = await Mood.findOne({
      $or: [
        { label: { $regex: new RegExp(`^${mood}$`, 'i') } },
        { mood: mood }
      ]
    });

    if (!moodDoc) {
      return res.status(400).json({ msg: 'Mood not recognized' });
    }

    // Create mood entry
    const moodEntry = new MoodEntry({
      user_id: userId,
      mood_id: moodDoc._id
    });

    await moodEntry.save();

    res.json({ msg: 'Mood recorded successfully' });
  } catch (err) {
    console.error('❌ Mood save error:', err.message);
    res.status(500).json({ msg: 'Failed to save mood' });
  }
});

// GET /api/mood - Fetch mood history (return only mood emoji and timestamp)
router.get('/', authenticateToken, async (req, res) => {
  const userId = req.user.id;

  // Mapping labels to emojis (for old entries stored with label only)
  const labelToEmoji = {
    'Happy': '😄',
    'Calm': '🙂',
    'Neutral': '😐',
    'Sad': '😔',
    'Angry': '😡',
  };

  try {
    const moodEntries = await MoodEntry.find({ user_id: userId })
      .populate('mood_id', 'mood label')
      .sort({ created_at: 1 });

    // Normalize output to always return `mood` as emoji
    const moodHistory = moodEntries.map(entry => ({
      created_at: entry.created_at,
      mood: entry.mood_id?.mood || labelToEmoji[entry.mood_id?.label] || '😐'
    }));

    res.json(moodHistory);
  } catch (err) {
    console.error('❌ Mood fetch error:', err.message);
    res.status(500).json({ error: 'Failed to fetch moods' });
  }
});

module.exports = router;
