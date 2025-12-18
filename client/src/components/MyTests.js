// MyTests Component - Mental health assessments (GAD-7, PHQ-9) and mood tracking
import React, { useEffect, useState } from 'react';
import axios from 'axios'; // HTTP client for API calls
import { useToast } from '../contexts/ToastContext'; // Toast notifications
import LoadingSpinner from './LoadingSpinner'; // Loading indicator component
import '../styles/Dashboard.css';

// Assessment answer options (0-3 scale for GAD-7 and PHQ-9)
const options = [
  { text: 'Not at all', value: 0 },
  { text: 'Several days', value: 1 },
  { text: 'More than half the days', value: 2 },
  { text: 'Nearly every day', value: 3 },
];

// Mood tracking options with emojis
const moodOptions = [
  { emoji: '😄', label: 'Happy', value: 'happy' },
  { emoji: '🙂', label: 'Calm', value: 'calm' },
  { emoji: '😐', label: 'Neutral', value: 'neutral' },
  { emoji: '😔', label: 'Sad', value: 'sad' },
  { emoji: '😡', label: 'Angry', value: 'angry' },
];

// MyTests component - Handles mental health assessments
const MyTests = () => {
  const { success, error } = useToast(); // Toast notification functions
  const [gadQuestions, setGadQuestions] = useState([]); // GAD-7 anxiety assessment questions
  const [phqQuestions, setPhqQuestions] = useState([]); // PHQ-9 depression assessment questions
  const [gadAnswers, setGadAnswers] = useState({}); // User's GAD-7 answers
  const [phqAnswers, setPhqAnswers] = useState({}); // User's PHQ-9 answers
  const [gadScore, setGadScore] = useState(null); // Calculated GAD-7 score
  const [phqScore, setPhqScore] = useState(null); // Calculated PHQ-9 score
  const [selectedMood, setSelectedMood] = useState(''); // Currently selected mood
  const [moodSubmitted, setMoodSubmitted] = useState(false); // Mood submission status
  const [loading, setLoading] = useState(false); // Loading state for questions
  const [submittingGad, setSubmittingGad] = useState(false); // GAD-7 submission in progress
  const [submittingPhq, setSubmittingPhq] = useState(false); // PHQ-9 submission in progress
  const [submittingMood, setSubmittingMood] = useState(false); // Mood submission in progress

  // Fetch assessment questions from API on component mount
  useEffect(() => {
    // Clear any cached data when component mounts (useful when switching users)
    setGadQuestions([]);
    setPhqQuestions([]);
    
    // Fetch GAD-7 and PHQ-9 questions from backend
    const fetchQuestions = async () => {
      try {
        const token = localStorage.getItem('token');
        
        if (!token) {
          console.error('❌ No token found in localStorage');
          error('Please login to access this page.');
          return;
        }

        // Check if server is reachable first
        try {
          await axios.get(`${process.env.REACT_APP_API_URL}/health`, { timeout: 3000 });
        } catch (healthErr) {
          console.error('❌ Server health check failed:', healthErr);
          error('Unable to connect to server. Please make sure the backend server is running on port 5001.');
          return;
        }

        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/questions/active`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        });
        
        // Handle both old format (res.data) and new format (res.data.data)
        const questions = res.data.data || res.data;
        
        if (!Array.isArray(questions)) {
          console.error('❌ Invalid questions format:', questions);
          error('Invalid response from server. Please try again.');
          return;
        }
        
        // Sort questions by creation order and add numeric index (1, 2, 3...)
        // Backend expects question_id as numbers 1, 2, 3, etc.
        const gad = questions
          .filter((q) => q.type === 'GAD-7')
          .map((q, index) => ({ ...q, questionIndex: index + 1 }));
          
        const phq = questions
          .filter((q) => q.type === 'PHQ-9')
          .map((q, index) => ({ ...q, questionIndex: index + 1 }));

        setGadQuestions(gad);
        setPhqQuestions(phq);
      } catch (err) {
        console.error('❌ Error fetching questions:', err);
        
        if (err.code === 'ERR_NETWORK' || err.message.includes('ERR_CONNECTION_REFUSED')) {
          error('Unable to connect to server. Please make sure the backend server is running on port 5001.');
        } else if (err.response?.status === 401) {
          error('Session expired. Please login again.');
          localStorage.removeItem('token');
          localStorage.removeItem('role');
          setTimeout(() => {
            window.location.href = '/';
          }, 2000);
        } else {
          error('Failed to load questions. Please refresh the page.');
        }
      }
    };

    fetchQuestions();
  }, [error]);

  const handleGadChange = (questionIndex, value) => {
    setGadAnswers({ ...gadAnswers, [questionIndex]: value });
  };

  const handlePhqChange = (questionIndex, value) => {
    setPhqAnswers({ ...phqAnswers, [questionIndex]: value });
  };

  const submitGad = async () => {
  const unanswered = gadQuestions.some((q) => !(q.questionIndex in gadAnswers));
  if (unanswered) {
    error('Please answer all GAD-7 questions before submitting.');
    return;
  }

  setSubmittingGad(true);
  const token = localStorage.getItem('token');
  
  // Convert answers to use numeric question indices as strings
  const formattedAnswers = {};
  Object.keys(gadAnswers).forEach(key => {
    formattedAnswers[key] = parseInt(gadAnswers[key], 10);
  });
  
  const payload = {
    answers: formattedAnswers,
    total_score: Object.values(gadAnswers).reduce((a, b) => a + parseInt(b), 0),
    type: 'GAD-7',
  };

  try {
    console.log('📤 Submitting GAD-7 assessment...');
    console.log('   Payload:', JSON.stringify(payload, null, 2));
    console.log('   Endpoint:', `${process.env.REACT_APP_API_URL}/api/assessment`);
    
    const res = await axios.post(
      `${process.env.REACT_APP_API_URL}/api/assessment`,
      payload,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log('✅ GAD-7 submission successful:', res.data);
    
    if (res.data.success) {
      setGadScore(payload.total_score);
      setGadAnswers({}); // Clear answers after successful submission
      success('GAD-7 assessment submitted successfully!');
    } else {
      error(res.data.error || 'Failed to submit assessment');
    }
  } catch (err) {
    console.error('❌ GAD-7 Submission Error:', err);
    console.error('   Response status:', err.response?.status);
    console.error('   Response data:', err.response?.data);
    console.error('   Error message:', err.message);
    
    let errorMessage = 'Something went wrong while submitting your GAD-7 assessment.';
    
    if (err.response?.data?.error) {
      errorMessage = err.response.data.error;
    } else if (err.response?.data?.msg) {
      errorMessage = err.response.data.msg;
    } else if (err.response?.status === 401) {
      errorMessage = 'Session expired. Please log in again.';
    } else if (err.response?.status === 400) {
      errorMessage = err.response.data.error || 'Invalid data. Please check your answers.';
    } else if (err.response?.status === 500) {
      errorMessage = 'Server error. Please try again later.';
    } else if (!err.response) {
      errorMessage = 'Network error. Please check your connection.';
    }
    
    error(errorMessage);
  } finally {
    setSubmittingGad(false);
  }
};

  const submitPhq = async () => {
  const unanswered = phqQuestions.some((q) => !(q.questionIndex in phqAnswers));
  if (unanswered) {
    error('Please answer all PHQ-9 questions before submitting.');
    return;
  }

  setSubmittingPhq(true);
  const token = localStorage.getItem('token');
  
  // Convert answers to use numeric question indices as strings
  const formattedAnswers = {};
  Object.keys(phqAnswers).forEach(key => {
    formattedAnswers[key] = parseInt(phqAnswers[key], 10);
  });
  
  const payload = {
    answers: formattedAnswers,
    total_score: Object.values(phqAnswers).reduce((a, b) => a + parseInt(b), 0),
    type: 'PHQ-9',
  };

  try {
    console.log('📤 Submitting PHQ-9 assessment...');
    console.log('   Payload:', JSON.stringify(payload, null, 2));
    console.log('   Endpoint:', `${process.env.REACT_APP_API_URL}/api/assessment`);
    
    const res = await axios.post(
      `${process.env.REACT_APP_API_URL}/api/assessment`,
      payload,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log('✅ PHQ-9 submission successful:', res.data);
    
    if (res.data.success) {
      setPhqScore(payload.total_score);
      setPhqAnswers({}); // Clear answers after successful submission
      success('PHQ-9 assessment submitted successfully!');
    } else {
      error(res.data.error || 'Failed to submit assessment');
    }
  } catch (err) {
    console.error('❌ PHQ-9 Submission Error:', err);
    console.error('   Response status:', err.response?.status);
    console.error('   Response data:', err.response?.data);
    console.error('   Error message:', err.message);
    
    let errorMessage = 'Something went wrong while submitting your PHQ-9 assessment.';
    
    if (err.response?.data?.error) {
      errorMessage = err.response.data.error;
    } else if (err.response?.data?.msg) {
      errorMessage = err.response.data.msg;
    } else if (err.response?.status === 401) {
      errorMessage = 'Session expired. Please log in again.';
    } else if (err.response?.status === 400) {
      errorMessage = err.response.data.error || 'Invalid data. Please check your answers.';
    } else if (err.response?.status === 500) {
      errorMessage = 'Server error. Please try again later.';
    } else if (!err.response) {
      errorMessage = 'Network error. Please check your connection.';
    }
    
    error(errorMessage);
  } finally {
    setSubmittingPhq(false);
  }
};

  const submitMood = async () => {
  if (!selectedMood) {
    error('Please select a mood before submitting.');
    return;
  }
  
  setSubmittingMood(true);
  const token = localStorage.getItem('token');

  try {
    await axios.post(
      `${process.env.REACT_APP_API_URL}/api/mood`,
      { mood: selectedMood },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setMoodSubmitted(true);
    success('Mood recorded successfully!');
  } catch (err) {
    console.error('Mood Submission Error:', err);
    error(err.response?.data?.msg || 'Something went wrong while submitting your mood.');
  } finally {
    setSubmittingMood(false);
  }
};

  return (
    <div className="wellness-container">
      <div className="wellness-header">
        <h1>My Tests</h1>
        <p>Complete assessments to track your mental wellness</p>
      </div>
    <div className="test-section">
      <h2 className="test-title">GAD-7 Assessment</h2>
      {gadQuestions.map((q) => (
        <div key={q.id} className="question-block">
          <p>{q.text}</p>
          <div className="option-group">
            {options.map((opt, idx) => (
              <label key={idx}>
                <input
                  type="radio"
                  name={`gad-${q.id}`}
                  value={opt.value}
                  checked={gadAnswers[q.questionIndex] === opt.value}
                  onChange={() => handleGadChange(q.questionIndex, opt.value)}
                />
                {opt.text}
              </label>
            ))}
          </div>
        </div>
      ))}
      <button className="submit-btn" onClick={submitGad} disabled={submittingGad}>
        {submittingGad ? 'Submitting...' : 'Submit GAD-7'}
      </button>
      {gadScore !== null && (
        <div className="score-box">Your GAD-7 Score: {gadScore}</div>
      )}

      <hr className="test-divider" />

      <h2 className="test-title">PHQ-9 Assessment</h2>
      {phqQuestions.map((q) => (
        <div key={q.id} className="question-block">
          <p>{q.text}</p>
          <div className="option-group">
            {options.map((opt, idx) => (
              <label key={idx}>
                <input
                  type="radio"
                  name={`phq-${q.id}`}
                  value={opt.value}
                  checked={phqAnswers[q.questionIndex] === opt.value}
                  onChange={() => handlePhqChange(q.questionIndex, opt.value)}
                />
                {opt.text}
              </label>
            ))}
          </div>
        </div>
      ))}
      <button className="submit-btn" onClick={submitPhq} disabled={submittingPhq}>
        {submittingPhq ? 'Submitting...' : 'Submit PHQ-9'}
      </button>
      {phqScore !== null && (
        <div className="score-box">Your PHQ-9 Score: {phqScore}</div>
      )}

      <hr className="test-divider" />

     <h2 className="test-title">Submit Your Mood</h2>
<div className="mood-emoji-grid">
  {moodOptions.map((mood, idx) => (
    <button
      key={idx}
      className={`emoji-button ${selectedMood === mood.value ? 'selected' : ''}`}
      onClick={() => setSelectedMood(mood.value)}
    >
      {mood.emoji}
    </button>
  ))}
</div>
<button
  className="submit-btn"
  onClick={submitMood}
  disabled={moodSubmitted || !selectedMood || submittingMood}
>
  {submittingMood ? 'Submitting...' : moodSubmitted ? 'Mood Submitted ✅' : 'Submit Mood'}
</button>
    </div>
    </div>
  );
};

export default MyTests;
