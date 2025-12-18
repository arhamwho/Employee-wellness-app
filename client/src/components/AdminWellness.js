import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useToast } from '../contexts/ToastContext';
import LoadingSpinner from './LoadingSpinner';
import '../styles/Dashboard.css';

const AdminWellness = () => {
  const { error } = useToast();
  const [participation, setParticipation] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('participation');

  useEffect(() => {
    if (activeTab === 'participation') {
      fetchParticipation();
    } else if (activeTab === 'report') {
      fetchReport();
    }
  }, [activeTab]);

  const fetchParticipation = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        error('Please login to view participation metrics');
        setLoading(false);
        return;
      }
      
      const res = await axios.get(
        `${process.env.REACT_APP_API_URL}/api/admin/wellness/participation`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (res.data.success) {
        setParticipation(res.data.data || null);
      } else {
        setParticipation(null);
        error(res.data.error || 'Failed to load participation metrics');
      }
    } catch (err) {
      console.error('Error fetching participation:', err);
      console.error('Error response:', err.response?.data);
      setParticipation(null);
      error(err.response?.data?.error || err.message || 'Failed to load participation metrics');
    } finally {
      setLoading(false);
    }
  };

  const fetchReport = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        error('Please login to view wellness report');
        setLoading(false);
        return;
      }
      
      const res = await axios.get(
        `${process.env.REACT_APP_API_URL}/api/admin/wellness/report`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (res.data.success) {
        setReport(res.data.data || null);
      } else {
        setReport(null);
        error(res.data.error || 'Failed to load wellness report');
      }
    } catch (err) {
      console.error('Error fetching report:', err);
      console.error('Error response:', err.response?.data);
      setReport(null);
      error(err.response?.data?.error || err.message || 'Failed to load wellness report');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="wellness-container">
      <div className="wellness-header">
        <h1>Admin Wellness Dashboard</h1>
        <p>Track participation and generate comprehensive wellness reports</p>
      </div>

      <div className="tab-buttons">
        <button
          className={activeTab === 'participation' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('participation')}
        >
          Participation Metrics
        </button>
        <button
          className={activeTab === 'report' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('report')}
        >
          Wellness Report
        </button>
      </div>

      {activeTab === 'participation' && participation && (
        <div className="participation-metrics">
          <div className="metrics-grid">
            <div className="metric-card">
              <h3>Challenges</h3>
              <div className="metric-value">{participation.challenges?.total || 0}</div>
              <div className="metric-details">
                <div>Active: {participation.challenges?.active || 0}</div>
                <div>Participants: {participation.challenges?.total_participants || 0}</div>
              </div>
            </div>

            <div className="metric-card">
              <h3>Activities</h3>
              <div className="metric-value">{participation.activities?.total || 0}</div>
              <div className="metric-details">
                <div>Active Users: {participation.activities?.active_users || 0}</div>
                <div>Types: {participation.activities?.by_type?.length || 0}</div>
              </div>
            </div>

            <div className="metric-card">
              <h3>Sessions</h3>
              <div className="metric-value">{participation.sessions?.total || 0}</div>
              <div className="metric-details">
                <div>Types: {participation.sessions?.by_type?.length || 0}</div>
              </div>
            </div>

            <div className="metric-card">
              <h3>Resources</h3>
              <div className="metric-value">{participation.resources?.total || 0}</div>
              <div className="metric-details">
                <div>Total Views: {participation.resources?.total_views || 0}</div>
              </div>
            </div>
          </div>

          {participation.activities?.by_type && participation.activities.by_type.length > 0 && (
            <div className="activity-breakdown">
              <h3>Activity Breakdown by Type</h3>
              <div className="breakdown-list">
                {participation.activities.by_type.map((activity, idx) => (
                  <div key={idx} className="breakdown-item">
                    <span className="breakdown-label">{activity.activity_type}</span>
                    <div className="breakdown-bar">
                      <div
                        className="breakdown-fill"
                        style={{
                          width: `${(activity.count / participation.activities.total) * 100}%`
                        }}
                      />
                    </div>
                    <span className="breakdown-value">
                      {activity.count} ({activity.total_points} pts)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'report' && report && (
        <div className="wellness-report">
          <div className="report-header">
            <h2>Wellness Report</h2>
            <div className="report-period">
              {new Date(report.period?.start_date).toLocaleDateString()} -{' '}
              {new Date(report.period?.end_date).toLocaleDateString()}
            </div>
          </div>

          <div className="report-section">
            <h3>Employee Participation</h3>
            <div className="report-stats">
              <div className="report-stat">
                <span className="stat-label">Total Employees:</span>
                <span className="stat-value">{report.employees?.total || 0}</span>
              </div>
              <div className="report-stat">
                <span className="stat-label">Active Employees:</span>
                <span className="stat-value">{report.employees?.active || 0}</span>
              </div>
              <div className="report-stat">
                <span className="stat-label">Participation Rate:</span>
                <span className="stat-value">{report.employees?.participation_rate || 0}%</span>
              </div>
            </div>
          </div>

          <div className="report-section">
            <h3>Points Distribution</h3>
            <div className="points-distribution">
              {Object.entries(report.points_distribution || {}).map(([range, count]) => (
                <div key={range} className="distribution-item">
                  <span className="distribution-range">{range} points</span>
                  <div className="distribution-bar">
                    <div
                      className="distribution-fill"
                      style={{
                        width: `${(count / report.employees.total) * 100}%`
                      }}
                    />
                  </div>
                  <span className="distribution-count">{count} employees</span>
                </div>
              ))}
            </div>
          </div>

          {report.top_performers && report.top_performers.length > 0 && (
            <div className="report-section">
              <h3>Top Performers</h3>
              <div className="top-performers-list">
                {report.top_performers.map((performer, idx) => (
                  <div key={idx} className="performer-item">
                    <span className="performer-rank">#{performer.rank}</span>
                    <span className="performer-name">{performer.name}</span>
                    <span className="performer-points">{performer.total_points} points</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {report.challenges && report.challenges.length > 0 && (
            <div className="report-section">
              <h3>Challenge Completion Rates</h3>
              <div className="challenges-list">
                {report.challenges.map((challenge, idx) => (
                  <div key={idx} className="challenge-report-item">
                    <div className="challenge-report-header">
                      <span className="challenge-title">{challenge.title}</span>
                      <span className="challenge-type">{challenge.type}</span>
                    </div>
                    <div className="challenge-report-stats">
                      <span>Participants: {challenge.total_participants}</span>
                      <span>Completed: {challenge.completed}</span>
                      <span>Rate: {challenge.completion_rate}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminWellness;
