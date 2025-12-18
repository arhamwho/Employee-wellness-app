import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useToast } from '../contexts/ToastContext';
import LoadingSpinner from './LoadingSpinner';
import '../styles/Dashboard.css';

const Sessions = () => {
  const { success, error } = useToast();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    session_type: 'yoga',
    title: '',
    description: '',
    instructor: '',
    scheduled_date: '',
    scheduled_time: '',
    duration: 60,
    location: ''
  });

  const sessionTypes = [
    { value: 'yoga', label: 'Yoga', icon: '🧘‍♀️' },
    { value: 'counseling', label: 'Counseling', icon: '💬' },
    { value: 'meditation', label: 'Meditation', icon: '🧘' },
    { value: 'fitness', label: 'Fitness', icon: '💪' },
    { value: 'nutrition', label: 'Nutrition', icon: '🥗' },
    { value: 'wellness-coaching', label: 'Wellness Coaching', icon: '🌟' },
  ];

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        error('Please login to view sessions');
        setLoading(false);
        return;
      }
      
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/sessions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.data.success) {
        setSessions(res.data.data || []);
      } else {
        setSessions([]);
        error(res.data.error || 'Failed to load sessions');
      }
    } catch (err) {
      console.error('Error fetching sessions:', err);
      console.error('Error response:', err.response?.data);
      setSessions([]);
      error(err.response?.data?.error || 'Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.title || !formData.title.trim()) {
      error('Please enter a title');
      return;
    }
    
    if (!formData.instructor || !formData.instructor.trim()) {
      error('Please enter an instructor name');
      return;
    }
    
    if (!formData.location || !formData.location.trim()) {
      error('Please enter a location');
      return;
    }
    
    if (!formData.scheduled_date || !formData.scheduled_time) {
      error('Please select both date and time');
      return;
    }

    // Validate duration
    if (!formData.duration || formData.duration < 1) {
      error('Duration must be at least 1 minute');
      return;
    }

    // Combine date and time
    const scheduledDateTime = new Date(`${formData.scheduled_date}T${formData.scheduled_time}`);
    
    if (isNaN(scheduledDateTime.getTime())) {
      error('Invalid date or time format');
      return;
    }
    
    if (scheduledDateTime < new Date()) {
      error('Cannot book sessions in the past');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        error('Please login to book a session');
        setSubmitting(false);
        return;
      }
      
      const payload = {
        session_type: formData.session_type,
        title: formData.title.trim(),
        description: formData.description ? formData.description.trim() : '',
        instructor: formData.instructor.trim(),
        scheduled_date: scheduledDateTime.toISOString(),
        duration: parseInt(formData.duration, 10),
        location: formData.location.trim()
      };
      
      const res = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/sessions`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (res.data.success) {
        success('Session booked successfully!');
        setShowBookingForm(false);
        setFormData({
          session_type: 'yoga',
          title: '',
          description: '',
          instructor: '',
          scheduled_date: '',
          scheduled_time: '',
          duration: 60,
          location: ''
        });
        fetchSessions();
      } else {
        error(res.data.error || 'Failed to book session');
      }
    } catch (err) {
      console.error('Error booking session:', err);
      console.error('Error response:', err.response?.data);
      const errorMessage = err.response?.data?.error || 
                          err.response?.data?.message ||
                          err.message || 
                          'Failed to book session';
      error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (sessionId) => {
    if (!window.confirm('Are you sure you want to cancel this session?')) return;

    try {
      const token = localStorage.getItem('token');
      const res = await axios.delete(
        `${process.env.REACT_APP_API_URL}/api/sessions/${sessionId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (res.data.success) {
        success('Session cancelled successfully');
        fetchSessions();
      } else {
        error(res.data.error || 'Failed to cancel session');
      }
    } catch (err) {
      console.error('Error cancelling session:', err);
      error(err.response?.data?.error || 'Failed to cancel session');
    }
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#10b981';
      case 'cancelled': return '#ef4444';
      case 'no-show': return '#f59e0b';
      default: return '#3b82f6';
    }
  };

  const upcomingSessions = sessions.filter(s => 
    new Date(s.scheduled_date) >= new Date() && s.status === 'scheduled'
  ).sort((a, b) => new Date(a.scheduled_date) - new Date(b.scheduled_date));

  const pastSessions = sessions.filter(s => 
    new Date(s.scheduled_date) < new Date() || s.status !== 'scheduled'
  ).sort((a, b) => new Date(b.scheduled_date) - new Date(a.scheduled_date));

  if (loading) return <LoadingSpinner />;

  return (
    <div className="wellness-container">
      <div className="wellness-header">
        <h1>Wellness Sessions</h1>
        <p>Book and manage your wellness sessions</p>
        <button 
          className="book-session-btn"
          onClick={() => setShowBookingForm(!showBookingForm)}
        >
          {showBookingForm ? 'Cancel' : '+ Book New Session'}
        </button>
      </div>

      {showBookingForm && (
        <div className="booking-form-section">
          <h2>Book a Session</h2>
          <form onSubmit={handleSubmit} className="session-form">
            <div className="form-row">
              <div className="form-group">
                <label>Session Type</label>
                <select
                  value={formData.session_type}
                  onChange={(e) => setFormData({ ...formData, session_type: e.target.value })}
                  required
                >
                  {sessionTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Duration (minutes)</label>
                <input
                  type="number"
                  min="15"
                  step="15"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Morning Yoga Session"
                required
              />
            </div>

            <div className="form-group">
              <label>Instructor</label>
              <input
                type="text"
                value={formData.instructor}
                onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                placeholder="Instructor name"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={formData.scheduled_date}
                  onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div className="form-group">
                <label>Time</label>
                <input
                  type="time"
                  value={formData.scheduled_time}
                  onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., Wellness Center, Room 101"
                required
              />
            </div>

            <div className="form-group">
              <label>Description (Optional)</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Additional notes..."
                rows="3"
              />
            </div>

            <button type="submit" className="submit-session-btn" disabled={submitting}>
              {submitting ? 'Booking...' : 'Book Session'}
            </button>
          </form>
        </div>
      )}

      <div className="sessions-sections">
        <div className="sessions-section">
          <h2>Upcoming Sessions ({upcomingSessions.length})</h2>
          {upcomingSessions.length === 0 ? (
            <div className="empty-state">
              <p>No upcoming sessions. Book one to get started!</p>
            </div>
          ) : (
            <div className="sessions-list">
              {upcomingSessions.map((session) => (
                <div key={session.id} className="session-card">
                  <div className="session-header">
                    <div className="session-type-icon">
                      {sessionTypes.find(t => t.value === session.session_type)?.icon || '📅'}
                    </div>
                    <div className="session-info">
                      <h3>{session.title}</h3>
                      <p className="session-type">{sessionTypes.find(t => t.value === session.session_type)?.label}</p>
                    </div>
                    <span 
                      className="session-status"
                      style={{ backgroundColor: getStatusColor(session.status) }}
                    >
                      {session.status}
                    </span>
                  </div>
                  
                  <div className="session-details">
                    <div className="session-detail-item">
                      <span className="detail-icon">👤</span>
                      <span>{session.instructor}</span>
                    </div>
                    <div className="session-detail-item">
                      <span className="detail-icon">📅</span>
                      <span>{formatDateTime(session.scheduled_date)}</span>
                    </div>
                    <div className="session-detail-item">
                      <span className="detail-icon">⏱️</span>
                      <span>{session.duration} minutes</span>
                    </div>
                    <div className="session-detail-item">
                      <span className="detail-icon">📍</span>
                      <span>{session.location}</span>
                    </div>
                  </div>

                  {session.status === 'scheduled' && (
                    <button
                      className="cancel-session-btn"
                      onClick={() => handleCancel(session.id)}
                    >
                      Cancel Session
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="sessions-section">
          <h2>Past Sessions ({pastSessions.length})</h2>
          {pastSessions.length === 0 ? (
            <div className="empty-state">
              <p>No past sessions.</p>
            </div>
          ) : (
            <div className="sessions-list">
              {pastSessions.slice(0, 5).map((session) => (
                <div key={session.id} className="session-card past">
                  <div className="session-header">
                    <div className="session-type-icon">
                      {sessionTypes.find(t => t.value === session.session_type)?.icon || '📅'}
                    </div>
                    <div className="session-info">
                      <h3>{session.title}</h3>
                      <p className="session-type">{sessionTypes.find(t => t.value === session.session_type)?.label}</p>
                    </div>
                    <span 
                      className="session-status"
                      style={{ backgroundColor: getStatusColor(session.status) }}
                    >
                      {session.status}
                    </span>
                  </div>
                  
                  <div className="session-details">
                    <div className="session-detail-item">
                      <span className="detail-icon">👤</span>
                      <span>{session.instructor}</span>
                    </div>
                    <div className="session-detail-item">
                      <span className="detail-icon">📅</span>
                      <span>{formatDateTime(session.scheduled_date)}</span>
                    </div>
                    {session.rating && (
                      <div className="session-detail-item">
                        <span className="detail-icon">⭐</span>
                        <span>{session.rating}/5</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sessions;
