// Assessment Routes - Handle mental health assessment submissions (GAD-7, PHQ-9)
const express = require('express');
const Assessment = require('../models/Assessment'); // Assessment data model
const AssessmentAnswer = require('../models/AssessmentAnswer'); // Individual answer model
const Question = require('../models/Question'); // Question model
const User = require('../models/User'); // User model
const auth = require('../middleware/auth'); // Authentication middleware
const moment = require('moment'); // Date manipulation library
const generateReport = require('../utils/generateReport'); // PDF report generator
const mongoose = require('mongoose'); // MongoDB ODM

const router = express.Router(); // Create Express router

// POST /api/assessment - Save assessment submission (GAD-7 or PHQ-9)
// Requires authentication - user must be logged in
router.post('/', auth, async (req, res) => {
  // Add detailed logging for debugging
  console.log('📝 Assessment submission received');
  console.log('   User ID:', req.user?.id);
  console.log('   Request body:', JSON.stringify(req.body, null, 2));

  try {
    // Validate authentication
    if (!req.user || !req.user.id) {
      console.error('❌ No user in request');
      return res.status(401).json({ 
        success: false,
        error: 'Authentication required' 
      });
    }

    const userId = req.user.id;
    let { answers, total_score, type = 'GAD-7' } = req.body;
    
    // Validate type exists and trim
    if (!type || typeof type !== 'string') {
      return res.status(400).json({ 
        success: false,
        error: 'Assessment type is required' 
      });
    }
    type = type.trim();

    // Validate input
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
      console.error('❌ Invalid answers format:', typeof answers, Array.isArray(answers));
      return res.status(400).json({ 
        success: false,
        error: 'Answers must be an object with question IDs as keys' 
      });
    }

    // Convert total_score to number if it's a string
    const numTotalScore = typeof total_score === 'string' ? parseFloat(total_score) : total_score;
    if (typeof numTotalScore !== 'number' || isNaN(numTotalScore)) {
      console.error('❌ Invalid total_score:', total_score);
      return res.status(400).json({ 
        success: false,
        error: 'total_score must be a valid number' 
      });
    }

    if (!['GAD-7', 'PHQ-9'].includes(type)) {
      console.error('❌ Invalid assessment type:', type);
      return res.status(400).json({ 
        success: false,
        error: 'Invalid assessment type. Must be GAD-7 or PHQ-9' 
      });
    }

    // Validate answers object has entries
    const answerEntries = Object.entries(answers);
    if (answerEntries.length === 0) {
      console.error('❌ No answers provided');
      return res.status(400).json({ 
        success: false,
        error: 'At least one answer is required' 
      });
    }

    // Convert userId to ObjectId if it's a string
    let userIdObjectId;
    try {
      userIdObjectId = mongoose.Types.ObjectId.isValid(userId) 
        ? new mongoose.Types.ObjectId(userId) 
        : userId;
    } catch (idError) {
      console.error('❌ Invalid user ID format:', userId);
      return res.status(400).json({ 
        success: false,
        error: 'Invalid user ID format' 
      });
    }

    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      console.error('❌ MongoDB not connected');
      return res.status(503).json({ 
        success: false,
        error: 'Database connection unavailable' 
      });
    }

    console.log('   Converted User ID:', userIdObjectId);
    console.log('   Answers count:', answerEntries.length);
    console.log('   Total score:', numTotalScore);
    console.log('   Type:', type);

    // Verify user exists
    const userExists = await User.findById(userIdObjectId);
    if (!userExists) {
      console.error('❌ User not found:', userIdObjectId);
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    console.log('   User verified:', userExists.email);

    // Create assessment
    const assessment = new Assessment({
      user_id: userIdObjectId,
      total_score: numTotalScore,
      type
    });

    const savedAssessment = await assessment.save();
    console.log('   Assessment saved:', savedAssessment._id);

    // Insert answers - validate each answer value
    const insertAnswersPromises = answerEntries.map(([questionId, value]) => {
      const numQuestionId = parseInt(questionId, 10);
      const numValue = typeof value === 'string' ? parseInt(value, 10) : value;
      
      if (isNaN(numQuestionId) || numQuestionId < 1) {
        throw new Error(`Invalid question ID: ${questionId}`);
      }
      
      if (isNaN(numValue) || numValue < 0 || numValue > 3) {
        throw new Error(`Invalid answer value for question ${questionId}. Must be between 0 and 3`);
      }
      
      return new AssessmentAnswer({
        assessment_id: savedAssessment._id,
        question_id: numQuestionId,
        answer_value: numValue
      }).save();
    });

    await Promise.all(insertAnswersPromises);
    console.log('   Answers saved:', insertAnswersPromises.length);
    console.log('✅ Assessment saved successfully');

    res.status(201).json({ 
      success: true,
      message: 'Assessment saved successfully',
      data: {
        assessmentId: savedAssessment._id,
        type: savedAssessment.type,
        total_score: savedAssessment.total_score,
        created_at: savedAssessment.created_at
      }
    });
  } catch (err) {
    console.error('❌ Assessment save error:', err.message);
    console.error('   Error name:', err.name);
    console.error('   Error stack:', err.stack);
    
    // Provide more specific error messages
    let errorMessage = 'Failed to save assessment';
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
      error: errorMessage 
    });
  }
});

// GET /api/assessment/today?type=GAD|PHQ - Check if assessment submitted today
router.get('/today', auth, async (req, res) => {
  const userId = req.user.id;
  const type = req.query.type || 'GAD-7';
  const today = moment().startOf('day').toDate();

  try {
    const assessment = await Assessment.findOne({
      user_id: userId,
      type: type,
      created_at: { $gte: today }
    });

    res.json({ 
      success: true,
      submitted: !!assessment 
    });
  } catch (err) {
    console.error('Error checking today assessment:', err);
    res.status(500).json({ success: false, error: 'Failed to check assessment' });
  }
});

// GET /api/assessment/history?type=GAD|PHQ - Assessment history by type
router.get('/history', auth, async (req, res) => {
  const userId = req.user.id;
  const type = req.query.type || 'GAD-7';

  try {
    const assessments = await Assessment.find({
      user_id: userId,
      type: type
    }).select('total_score created_at').sort({ created_at: 1 });

    res.json({ 
      success: true,
      data: assessments 
    });
  } catch (err) {
    console.error('Error fetching assessment history:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch history' });
  }
});

// GET /api/assessment/report - Download Apple Health-style report
router.get('/report', auth, async (req, res) => {
  try {
    // Check MongoDB connection
    if (mongoose.connection.readyState !== 1) {
      console.error('❌ MongoDB not connected');
      return res.status(503).json({ 
        success: false,
        error: 'Database connection unavailable' 
      });
    }

    const userId = req.user.id;

    const user = await User.findById(userId).select('name date_of_birth');
    if (!user) {
      return res.status(404).json({ 
        success: false,
        error: 'User not found' 
      });
    }

    // Get latest GAD-7 assessment
    const latestGad = await Assessment.findOne({
      user_id: userId,
      type: 'GAD-7'
    }).sort({ created_at: -1 });

    // Get latest PHQ-9 assessment
    const latestPhq = await Assessment.findOne({
      user_id: userId,
      type: 'PHQ-9'
    }).sort({ created_at: -1 });

    if (!latestGad && !latestPhq) {
      return res.status(404).json({ 
        success: false,
        error: 'No assessments found to generate report' 
      });
    }

    let gadAnswers = [];
    let phqAnswers = [];
    let gadScore = 0;
    let phqScore = 0;

    if (latestGad) {
      const gadAnswerDocs = await AssessmentAnswer.find({
        assessment_id: latestGad._id
      }).sort({ question_id: 1 });

      // Get all GAD-7 questions sorted by creation date (order)
      const gadQuestions = await Question.find({
        type: 'GAD-7',
        is_active: true
      }).sort({ created_at: 1 });

      gadAnswers = gadAnswerDocs.map((answer, idx) => {
        const question = gadQuestions[idx] || gadQuestions[answer.question_id - 1];
        return {
          question: question?.text || `Question ${answer.question_id}`,
          responseText: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'][answer.answer_value] || 'Not specified'
        };
      });

      gadScore = latestGad.total_score;
    }

    if (latestPhq) {
      const phqAnswerDocs = await AssessmentAnswer.find({
        assessment_id: latestPhq._id
      }).sort({ question_id: 1 });

      // Get all PHQ-9 questions sorted by creation date (order)
      const phqQuestions = await Question.find({
        type: 'PHQ-9',
        is_active: true
      }).sort({ created_at: 1 });

      phqAnswers = phqAnswerDocs.map((answer, idx) => {
        const question = phqQuestions[idx] || phqQuestions[answer.question_id - 1];
        return {
          question: question?.text || `Question ${answer.question_id}`,
          responseText: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'][answer.answer_value] || 'Not specified'
        };
      });

      phqScore = latestPhq.total_score;
    }

    const averageScore = gadScore && phqScore ? Math.round((gadScore + phqScore) / 2) : (gadScore || phqScore);

    const doc = generateReport(user, gadAnswers, phqAnswers, gadScore, phqScore, averageScore);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=assessment_report.pdf');

    doc.pipe(res);
    doc.end();
  } catch (err) {
    console.error('❌ PDF generation error:', err.message);
    console.error('   Stack:', err.stack);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to generate report',
      message: err.message 
    });
  }
});

// GET /api/assessment/all - Admin-only: View full employee assessment history
router.get('/all', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ 
        success: false,
        error: 'Access denied' 
      });
    }

    const assessments = await Assessment.find()
      .populate('user_id', 'name')
      .sort({ created_at: -1 });

    const withSeverity = assessments.map(assessment => {
      let severity = 'None';
      if (assessment.type === 'GAD-7') {
        if (assessment.total_score >= 15) severity = 'Severe';
        else if (assessment.total_score >= 10) severity = 'Moderate';
        else if (assessment.total_score >= 5) severity = 'Mild';
      } else if (assessment.type === 'PHQ-9') {
        if (assessment.total_score >= 20) severity = 'Severe';
        else if (assessment.total_score >= 15) severity = 'Moderately Severe';
        else if (assessment.total_score >= 10) severity = 'Moderate';
        else if (assessment.total_score >= 5) severity = 'Mild';
      }
      return {
        id: assessment._id,
        employee_name: assessment.user_id?.name || 'Unknown',
        date: assessment.created_at,
        type: assessment.type,
        score: assessment.total_score,
        severity
      };
    });

    res.json({ 
      success: true,
      data: withSeverity 
    });
  } catch (err) {
    console.error('❌ Failed to fetch admin assessment history:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch history' });
  }
});

module.exports = router;
