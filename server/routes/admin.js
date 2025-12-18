const express = require('express');
const router = express.Router();
const ReminderSettings = require('../models/ReminderSettings');
const User = require('../models/User');
const Assessment = require('../models/Assessment');
const MoodEntry = require('../models/MoodEntry');
const Mood = require('../models/Mood');
const authenticateToken = require('../middleware/auth');

// GET /api/admin/reminder-settings
router.get('/reminder-settings', authenticateToken, async (req, res) => {
  try {
    const settings = await ReminderSettings.findOne().sort({ created_at: -1 });
    if (!settings) {
      return res.json({
        mood_popup_1: '',
        mood_popup_2: '',
        water_interval_minutes: '',
        posture_interval_minutes: '',
      });
    }
    res.json(settings);
  } catch (err) {
    console.error('❌ Error fetching reminder settings:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/admin/reminder-settings
router.post('/reminder-settings', authenticateToken, async (req, res) => {
  let { mood_popup_1, mood_popup_2, water_interval_minutes, posture_interval_minutes } = req.body;

  try {
    mood_popup_1 = mood_popup_1?.trim() === '' ? null : mood_popup_1;
    mood_popup_2 = mood_popup_2?.trim() === '' ? null : mood_popup_2;
    water_interval_minutes = isNaN(parseInt(water_interval_minutes)) ? null : parseInt(water_interval_minutes);
    posture_interval_minutes = isNaN(parseInt(posture_interval_minutes)) ? null : parseInt(posture_interval_minutes);

    const settings = new ReminderSettings({
      mood_popup_1,
      mood_popup_2,
      water_interval_minutes,
      posture_interval_minutes
    });

    await settings.save();

    res.json({ message: 'Settings saved successfully!' });
  } catch (err) {
    console.error('❌ Error saving reminder settings:', err.message);
    res.status(500).json({ error: 'Failed to save settings' });
  }
});

// GET /api/admin/employees
router.get('/employees', authenticateToken, async (req, res) => {
  try {
    const { state, city, designation, theme } = req.query;

    const query = { role: 'employee' };
    if (state) query.state = state;
    if (city) query.city = city;
    if (designation) query.designation = designation;
    if (theme) query.theme = theme;

    const employees = await User.find(query)
      .select('_id name email date_of_birth age theme designation state city')
      .lean();

    const formatted = employees.map(emp => ({
      id: emp._id,
      name: emp.name,
      email: emp.email,
      date_of_birth: emp.date_of_birth,
      age: emp.age,
      theme: emp.theme,
      designation: emp.designation,
      state: emp.state,
      city: emp.city
    }));

    res.json(formatted);
  } catch (err) {
    console.error('❌ Error fetching employees with filters:', err.message);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// GET /api/admin/employee-details/:id
router.get('/employee-details/:id', authenticateToken, async (req, res) => {
  const employeeId = req.params.id;

  try {
    const user = await User.findById(employeeId).select('name');
    if (!user) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const assessments = await Assessment.find({ user_id: employeeId })
      .sort({ created_at: -1 })
      .lean();

    const formattedAssessments = assessments.map(ass => {
      let severity = 'None';
      if (ass.type === 'GAD-7') {
        if (ass.total_score >= 15) severity = 'Severe';
        else if (ass.total_score >= 10) severity = 'Moderate';
        else if (ass.total_score >= 5) severity = 'Mild';
      } else if (ass.type === 'PHQ-9') {
        if (ass.total_score >= 20) severity = 'Severe';
        else if (ass.total_score >= 15) severity = 'Moderately Severe';
        else if (ass.total_score >= 10) severity = 'Moderate';
        else if (ass.total_score >= 5) severity = 'Mild';
      }
      return {
        type: ass.type,
        score: ass.total_score,
        date: ass.created_at,
        severity
      };
    });

    const moodEntries = await MoodEntry.find({ user_id: employeeId })
      .populate('mood_id', 'mood')
      .sort({ created_at: -1 })
      .lean();

    const formattedMoods = moodEntries.map(entry => ({
      mood: entry.mood_id?.mood || '😐',
      date: entry.created_at
    }));

    res.json({
      name: user.name,
      assessments: formattedAssessments,
      moods: formattedMoods,
    });
  } catch (err) {
    console.error('❌ Error fetching employee details:', err.message);
    res.status(500).json({ error: 'Failed to fetch details' });
  }
});

module.exports = router;
