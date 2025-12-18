import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useToast } from '../contexts/ToastContext';
import LoadingSpinner from './LoadingSpinner';
import '../styles/Dashboard.css';

const Activities = () => {
  const { success, error } = useToast();
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState(null);
  const [userPoints, setUserPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    activity_type: 'steps',
    value: '',
    unit: 'count',
    description: '',
    challenge_id: '',
    date: new Date().toISOString().split('T')[0]
  });

  const activityTypes = [
    { value: 'steps', label: 'Steps', icon: '🚶', unit: 'steps' },
    { value: 'meditation', label: 'Meditation', icon: '🧘', unit: 'minutes' },
    { value: 'water', label: 'Water', icon: '💧', unit: 'glasses' },
    { value: 'exercise', label: 'Exercise', icon: '💪', unit: 'minutes' },
    { value: 'sleep', label: 'Sleep', icon: '😴', unit: 'hours' },
    { value: 'nutrition', label: 'Nutrition', icon: '🥗', unit: 'meals' },
    { value: 'yoga', label: 'Yoga', icon: '🧘‍♀️', unit: 'minutes' },
    { value: 'counseling', label: 'Counseling', icon: '💬', unit: 'session' },
  ];

  useEffect(() => {
    fetchActivities();
    fetchStats();
    fetchUserPoints();
  }, []);

  const fetchActivities = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        error('Please login to view activities');
        setLoading(false);
        return;
      }
      
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/activities`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.data.success) {
        setActivities(res.data.data || []);
      } else {
        setActivities([]);
        error(res.data.error || 'Failed to load activities');
      }
    } catch (err) {
      console.error('Error fetching activities:', err);
      console.error('Error response:', err.response?.data);
      setActivities([]);
      error(err.response?.data?.error || err.message || 'Failed to load activities');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/activities/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(res.data.data || res.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const fetchUserPoints = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserPoints(res.data.points || 0);
    } catch (err) {
      console.error('Error fetching user points:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.value || parseFloat(formData.value) <= 0) {
      error('Please enter a valid activity value');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        ...formData,
        value: parseFloat(formData.value),
        challenge_id: formData.challenge_id || null
      };
      
      const res = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/activities`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      success(`Activity logged! You earned ${res.data.data?.points_earned || 0} points!`);
      setFormData({
        activity_type: 'steps',
        value: '',
        unit: 'count',
        description: '',
        challenge_id: '',
        date: new Date().toISOString().split('T')[0]
      });
      fetchActivities();
      fetchStats();
      fetchUserPoints();
    } catch (err) {
      error(err.response?.data?.error || 'Failed to log activity');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTypeChange = (type) => {
    const selectedType = activityTypes.find(t => t.value === type);
    setFormData({
      ...formData,
      activity_type: type,
      unit: selectedType?.unit || 'count'
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="wellness-container">
      <div className="wellness-header">
        <h1>Log Activities</h1>
        <p>Track your wellness activities and earn points!</p>
        <div className="points-display">
          <span className="points-label">Your Points:</span>
          <span className="points-value">{userPoints.toLocaleString()}</span>
        </div>
      </div>

      <div className="activities-layout">
        <div className="activity-form-section">
          <h2>Log New Activity</h2>
          <form onSubmit={handleSubmit} className="activity-form">
            <div className="form-group">
              <label>Activity Type</label>
              <div className="activity-type-grid">
                {activityTypes.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    className={`activity-type-btn ${formData.activity_type === type.value ? 'active' : ''}`}
                    onClick={() => handleTypeChange(type.value)}
                  >
                    <span className="activity-icon">{type.icon}</span>
                    <span>{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Value ({formData.unit})</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                placeholder={`Enter ${formData.unit}`}
                required
              />
            </div>

            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                max={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            <div className="form-group">
              <label>Description (Optional)</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Add a note about this activity..."
                rows="3"
              />
            </div>

            <button type="submit" className="submit-activity-btn" disabled={submitting}>
              {submitting ? 'Logging...' : 'Log Activity'}
            </button>
          </form>
        </div>

        <div className="activities-stats-section">
          <h2>Your Statistics</h2>
          {stats && (
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">{stats.total_activities || 0}</div>
                <div className="stat-label">Total Activities</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.total_points || 0}</div>
                <div className="stat-label">Total Points Earned</div>
              </div>
            </div>
          )}

          <h3 style={{ marginTop: '2rem' }}>Recent Activities</h3>
          <div className="activities-list">
            {activities.length === 0 ? (
              <div className="empty-state">
                <p>No activities logged yet. Start logging to earn points!</p>
              </div>
            ) : (
              activities.slice(0, 10).map((activity) => (
                <div key={activity.id} className="activity-item">
                  <div className="activity-icon-small">
                    {activityTypes.find(t => t.value === activity.activity_type)?.icon || '📝'}
                  </div>
                  <div className="activity-details">
                    <div className="activity-type-name">
                      {activityTypes.find(t => t.value === activity.activity_type)?.label || activity.activity_type}
                    </div>
                    <div className="activity-meta">
                      {activity.value} {activity.unit} • {new Date(activity.date).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="activity-points">
                    +{activity.points_earned} pts
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Activities;
