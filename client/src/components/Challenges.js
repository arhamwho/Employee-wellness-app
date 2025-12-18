// Challenges Component - Wellness challenges and participation tracking
import React, { useState, useEffect } from 'react';
import axios from 'axios'; // HTTP client for API calls
import { useToast } from '../contexts/ToastContext'; // Toast notifications
import LoadingSpinner from './LoadingSpinner'; // Loading indicator
import '../styles/Dashboard.css';

// Challenges component - Manages wellness challenges
const Challenges = () => {
  const { success, error } = useToast(); // Toast notification functions
  const [challenges, setChallenges] = useState([]); // All available challenges
  const [myChallenges, setMyChallenges] = useState([]); // Challenges user has joined
  const [loading, setLoading] = useState(true); // Loading state
  const [activeTab, setActiveTab] = useState('all'); // Active tab ('all' or 'my')

  // Fetch challenges on component mount
  useEffect(() => {
    fetchChallenges(); // Fetch all available challenges
    fetchMyChallenges(); // Fetch user's joined challenges
  }, []);

  // Fetch all available challenges from API
  const fetchChallenges = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        error('Please login to view challenges');
        setLoading(false);
        return;
      }
      
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/challenges`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.data.success) {
        setChallenges(res.data.data || []);
      } else {
        setChallenges([]);
        error(res.data.error || 'Failed to load challenges');
      }
    } catch (err) {
      console.error('Error fetching challenges:', err);
      console.error('Error response:', err.response?.data);
      setChallenges([]);
      error(err.response?.data?.error || err.message || 'Failed to load challenges');
    } finally {
      setLoading(false);
    }
  };

  // Fetch challenges that the current user has joined
  const fetchMyChallenges = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/challenges/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMyChallenges(res.data.data || res.data || []);
    } catch (err) {
      console.error('Error fetching my challenges:', err);
    }
  };

  // Handle joining a challenge - Adds user to challenge participants
  const handleJoinChallenge = async (challengeId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${process.env.REACT_APP_API_URL}/api/challenges/${challengeId}/join`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      success('Successfully joined challenge!');
      fetchChallenges();
      fetchMyChallenges();
    } catch (err) {
      error(err.response?.data?.error || 'Failed to join challenge');
    }
  };

  const getProgressPercentage = (progress, target) => {
    return Math.min(100, (progress / target) * 100);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) return <LoadingSpinner />;

  const displayChallenges = activeTab === 'all' ? challenges : myChallenges;

  return (
    <div className="wellness-container">
      <div className="wellness-header">
        <h1>Wellness Challenges</h1>
        <p>Join challenges to stay motivated and earn points!</p>
      </div>

      <div className="tab-buttons">
        <button
          className={activeTab === 'all' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('all')}
        >
          All Challenges
        </button>
        <button
          className={activeTab === 'my' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('my')}
        >
          My Challenges ({myChallenges.length})
        </button>
      </div>

      <div className="challenges-grid">
        {displayChallenges.length === 0 ? (
          <div className="empty-state">
            <p>No challenges available at the moment.</p>
          </div>
        ) : (
          displayChallenges.map((challenge) => (
            <div key={challenge.id} className="challenge-card">
              <div className="challenge-header">
                <h3>{challenge.title}</h3>
                <span className={`challenge-type ${challenge.type}`}>
                  {challenge.type}
                </span>
              </div>
              
              <p className="challenge-description">{challenge.description}</p>
              
              <div className="challenge-details">
                <div className="detail-item">
                  <span className="detail-label">Target:</span>
                  <span className="detail-value">
                    {challenge.target_value} {challenge.unit}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Points:</span>
                  <span className="detail-value">{challenge.points_reward}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Ends:</span>
                  <span className="detail-value">{formatDate(challenge.end_date)}</span>
                </div>
              </div>

              {activeTab === 'all' && challenge.is_joined ? (
                <div className="challenge-status">
                  <div className="progress-bar-container">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${getProgressPercentage(
                            challenge.user_progress || 0,
                            challenge.target_value
                          )}%`
                        }}
                      />
                    </div>
                    <span className="progress-text">
                      {challenge.user_progress || 0} / {challenge.target_value}
                    </span>
                  </div>
                  {challenge.user_completed && (
                    <span className="completed-badge">✓ Completed</span>
                  )}
                </div>
              ) : activeTab === 'my' ? (
                <div className="challenge-status">
                  <div className="progress-bar-container">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${getProgressPercentage(
                            challenge.user_progress || 0,
                            challenge.target_value
                          )}%`
                        }}
                      />
                    </div>
                    <span className="progress-text">
                      {challenge.user_progress || 0} / {challenge.target_value}
                    </span>
                  </div>
                  {challenge.user_completed && (
                    <span className="completed-badge">✓ Completed</span>
                  )}
                </div>
              ) : (
                <button
                  className="join-challenge-btn"
                  onClick={() => handleJoinChallenge(challenge.id)}
                >
                  Join Challenge
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Challenges;
