const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Assessment = require('../models/Assessment');
const MoodEntry = require('../models/MoodEntry');
const authenticateToken = require('../middleware/auth');

// GET /api/admin/stats/overview
router.get('/overview', authenticateToken, async (req, res) => {
  try {
    const totalEmployees = await User.countDocuments({ role: 'employee' });
    const gadSubmissions = await Assessment.countDocuments({ type: 'GAD-7' });
    const phqSubmissions = await Assessment.countDocuments({ type: 'PHQ-9' });
    const moodEntries = await MoodEntry.countDocuments();

    res.json({
      totalEmployees,
      gadSubmissions,
      phqSubmissions,
      moodEntries,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// GET /api/admin/stats/severity
router.get('/severity', authenticateToken, async (req, res) => {
  try {
    const assessments = await Assessment.find({ type: { $in: ['GAD-7', 'PHQ-9'] } });

    const severityCounts = {
      'Mild': 0,
      'Moderate': 0,
      'Moderately Severe': 0,
      'Severe': 0
    };

    assessments.forEach(ass => {
      let severity = 'Mild';
      if (ass.type === 'GAD-7') {
        if (ass.total_score > 15) severity = 'Severe';
        else if (ass.total_score > 10) severity = 'Moderate';
        else if (ass.total_score > 5) severity = 'Mild';
      } else if (ass.type === 'PHQ-9') {
        if (ass.total_score > 20) severity = 'Severe';
        else if (ass.total_score > 15) severity = 'Moderately Severe';
        else if (ass.total_score > 10) severity = 'Moderate';
        else if (ass.total_score > 5) severity = 'Mild';
      }
      severityCounts[severity] = (severityCounts[severity] || 0) + 1;
    });

    const formatted = Object.entries(severityCounts).map(([name, count]) => ({
      name,
      y: count
    }));

    res.json(formatted);
  } catch (err) {
    console.error('Error in severity stats:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// GET /api/admin/stats/daily-submissions
router.get('/daily-submissions', authenticateToken, async (req, res) => {
  try {
    const assessments = await Assessment.find().sort({ created_at: 1 });

    const submissionMap = {};

    assessments.forEach(ass => {
      const date = new Date(ass.created_at).toISOString().split('T')[0];
      if (!submissionMap[date]) {
        submissionMap[date] = { date, gad7_count: 0, phq9_count: 0 };
      }
      if (ass.type === 'GAD-7') {
        submissionMap[date].gad7_count++;
      } else if (ass.type === 'PHQ-9') {
        submissionMap[date].phq9_count++;
      }
    });

    const finalData = Object.values(submissionMap);
    res.json(finalData);
  } catch (err) {
    console.error('Error fetching daily submissions:', err);
    res.status(500).json({ msg: 'Internal server error' });
  }
});

// GET /api/admin/stats/mood-distribution
router.get('/mood-distribution', authenticateToken, async (req, res) => {
  try {
    const moodEntries = await MoodEntry.find()
      .populate('mood_id', 'mood label');

    const moodCounts = {};

    moodEntries.forEach(entry => {
      const moodLabel = entry.mood_id?.label || entry.mood_id?.mood || 'Unknown';
      moodCounts[moodLabel] = (moodCounts[moodLabel] || 0) + 1;
    });

    const formatted = Object.entries(moodCounts)
      .map(([label, count]) => ({
        label,
        count
      }))
      .sort((a, b) => b.count - a.count);

    res.json(formatted);
  } catch (err) {
    console.error('Error in mood-distribution:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// GET /api/admin/stats/average-scores
router.get('/average-scores', authenticateToken, async (req, res) => {
  try {
    const assessments = await Assessment.find().sort({ created_at: 1 });

    const dateMap = {};

    assessments.forEach(ass => {
      const date = new Date(ass.created_at).toISOString().split('T')[0];
      if (!dateMap[date]) {
        dateMap[date] = { date, gad7_scores: [], phq9_scores: [] };
      }
      if (ass.type === 'GAD-7') {
        dateMap[date].gad7_scores.push(ass.total_score);
      } else if (ass.type === 'PHQ-9') {
        dateMap[date].phq9_scores.push(ass.total_score);
      }
    });

    const formatted = Object.values(dateMap).map(entry => ({
      date: entry.date,
      avg_gad7_score: entry.gad7_scores.length > 0
        ? (entry.gad7_scores.reduce((a, b) => a + b, 0) / entry.gad7_scores.length).toFixed(2)
        : null,
      avg_phq9_score: entry.phq9_scores.length > 0
        ? (entry.phq9_scores.reduce((a, b) => a + b, 0) / entry.phq9_scores.length).toFixed(2)
        : null
    }));

    res.json(formatted);
  } catch (err) {
    console.error('Error fetching average scores:', err.message);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
