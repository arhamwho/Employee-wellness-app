const mongoose = require('mongoose');

const assessmentAnswerSchema = new mongoose.Schema({
  assessment_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assessment',
    required: true
  },
  question_id: {
    type: Number,
    required: true
  },
  answer_value: {
    type: Number,
    required: true
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('AssessmentAnswer', assessmentAnswerSchema);


