import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import axios from 'axios';
import EmptyState from './EmptyState';
import LoadingSpinner from './LoadingSpinner';
import '../styles/Dashboard.css';
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend);

const moodLabels = {
  1: '😡 Angry',
  2: '😔 Sad',
  3: '😐 Neutral',
  4: '🙂 Calm',
  5: '😄 Happy',
};

const MyStats = () => {
  const [gadData, setGadData] = useState([]);
  const [phqData, setPhqData] = useState([]);
  const [moodData, setMoodData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Helper function to get severity interpretation
  const getGadSeverity = (score) => {
    if (score >= 15) return { level: 'Severe', color: '#ef4444', emoji: '🔴' };
    if (score >= 10) return { level: 'Moderate', color: '#f59e0b', emoji: '🟡' };
    if (score >= 5) return { level: 'Mild', color: '#10b981', emoji: '🟢' };
    return { level: 'Minimal', color: '#3b82f6', emoji: '🔵' };
  };

  const getPhqSeverity = (score) => {
    if (score >= 20) return { level: 'Severe', color: '#ef4444', emoji: '🔴' };
    if (score >= 15) return { level: 'Moderately Severe', color: '#f97316', emoji: '🟠' };
    if (score >= 10) return { level: 'Moderate', color: '#f59e0b', emoji: '🟡' };
    if (score >= 5) return { level: 'Mild', color: '#10b981', emoji: '🟢' };
    return { level: 'Minimal', color: '#3b82f6', emoji: '🔵' };
  };

  // Get latest scores
  const latestGad = gadData.length > 0 ? gadData[gadData.length - 1] : null;
  const latestPhq = phqData.length > 0 ? phqData[phqData.length - 1] : null;
  
  // Calculate averages
  const avgGad = gadData.length > 0 
    ? Math.round(gadData.reduce((sum, d) => sum + d.total_score, 0) / gadData.length * 10) / 10 
    : 0;
  const avgPhq = phqData.length > 0 
    ? Math.round(phqData.reduce((sum, d) => sum + d.total_score, 0) / phqData.length * 10) / 10 
    : 0;

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');

        const gad = await axios.get(`${process.env.REACT_APP_API_URL}/api/assessment/history?type=GAD-7`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const phq = await axios.get(`${process.env.REACT_APP_API_URL}/api/assessment/history?type=PHQ-9`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const mood = await axios.get(`${process.env.REACT_APP_API_URL}/api/mood`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        // Fix: API returns { success: true, data: [...] }
        setGadData(gad.data?.data || gad.data || []);
        setPhqData(phq.data?.data || phq.data || []);
        setMoodData(mood.data?.data || mood.data || []);
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const formatChartData = (data) => ({
    labels: data.map(d => new Date(d.created_at).toLocaleDateString()),
    datasets: [
      {
        label: 'Score',
        data: data.map(d => d.total_score),
        fill: false,
        borderColor: '#1a4f8b',
        tension: 0.3,
      },
    ],
  });

  const formatMoodChartData = (data) => {
    const emojiToValue = {
      '😄': 5, // happy
      '🙂': 4, // calm
      '😐': 3, // neutral
      '😔': 2, // sad
      '😡': 1, // angry
    };

    const sorted = [...data].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    return {
      labels: sorted.map(entry =>
        new Date(entry.created_at).toLocaleString(undefined, {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        })
      ),
      datasets: [
        {
          label: 'Mood Level',
          data: sorted.map(entry => emojiToValue[entry.mood] || 0),
          fill: false,
          borderColor: '#1a4f8b',
          tension: 0.3,
        },
      ],
    };
  };

  const moodYAxis = {
    ticks: {
      callback: function (value) {
        return moodLabels[value] || '';
      },
      stepSize: 1,
      min: 1,
      max: 5,
    },
  };

  const downloadReport = async () => {
    const token = localStorage.getItem('token');
    const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/assessment/report`, {
      headers: { Authorization: `Bearer ${token}` },
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Mental_Health_Report.pdf');
    document.body.appendChild(link);
    link.click();
  };

  if (loading && gadData.length === 0 && phqData.length === 0 && moodData.length === 0) {
    return (
      <div className="stats-section">
        <LoadingSpinner message="Loading your statistics..." />
      </div>
    );
  }

  return (
    <div className="wellness-container">
      <div className="wellness-header">
        <h1>My Stats</h1>
        <p>Track your mental wellness progress over time</p>
      </div>
    <div className="stats-section">
      {/* Summary Cards */}
      <div className="stats-summary-grid">
        {/* GAD-7 Summary Card */}
        <div className="stat-summary-card">
          <div className="stat-card-header">
            <h3>GAD-7 Assessment</h3>
            <span className="stat-card-icon">📊</span>
          </div>
          {latestGad ? (
            <>
              <div className="stat-score-display">
                <span className="stat-score-value">{latestGad.total_score}</span>
                <span className="stat-score-max">/ 21</span>
              </div>
              <div className="stat-severity" style={{ color: getGadSeverity(latestGad.total_score).color }}>
                <span className="stat-severity-emoji">{getGadSeverity(latestGad.total_score).emoji}</span>
                <span className="stat-severity-text">{getGadSeverity(latestGad.total_score).level}</span>
              </div>
              <div className="stat-meta">
                <div className="stat-meta-item">
                  <span className="stat-meta-label">Latest:</span>
                  <span className="stat-meta-value">{new Date(latestGad.created_at).toLocaleDateString()}</span>
                </div>
                {gadData.length > 1 && (
                  <div className="stat-meta-item">
                    <span className="stat-meta-label">Average:</span>
                    <span className="stat-meta-value">{avgGad}</span>
                  </div>
                )}
                <div className="stat-meta-item">
                  <span className="stat-meta-label">Total Assessments:</span>
                  <span className="stat-meta-value">{gadData.length}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="stat-empty">
              <p>No GAD-7 assessments yet</p>
              <p className="stat-empty-hint">Complete an assessment to see your data</p>
            </div>
          )}
        </div>

        {/* PHQ-9 Summary Card */}
        <div className="stat-summary-card">
          <div className="stat-card-header">
            <h3>PHQ-9 Assessment</h3>
            <span className="stat-card-icon">📈</span>
          </div>
          {latestPhq ? (
            <>
              <div className="stat-score-display">
                <span className="stat-score-value">{latestPhq.total_score}</span>
                <span className="stat-score-max">/ 27</span>
              </div>
              <div className="stat-severity" style={{ color: getPhqSeverity(latestPhq.total_score).color }}>
                <span className="stat-severity-emoji">{getPhqSeverity(latestPhq.total_score).emoji}</span>
                <span className="stat-severity-text">{getPhqSeverity(latestPhq.total_score).level}</span>
              </div>
              <div className="stat-meta">
                <div className="stat-meta-item">
                  <span className="stat-meta-label">Latest:</span>
                  <span className="stat-meta-value">{new Date(latestPhq.created_at).toLocaleDateString()}</span>
                </div>
                {phqData.length > 1 && (
                  <div className="stat-meta-item">
                    <span className="stat-meta-label">Average:</span>
                    <span className="stat-meta-value">{avgPhq}</span>
                  </div>
                )}
                <div className="stat-meta-item">
                  <span className="stat-meta-label">Total Assessments:</span>
                  <span className="stat-meta-value">{phqData.length}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="stat-empty">
              <p>No PHQ-9 assessments yet</p>
              <p className="stat-empty-hint">Complete an assessment to see your data</p>
            </div>
          )}
        </div>
      </div>

      {/* GAD-7 Chart */}
      <h2 className="test-title" style={{ marginTop: '2rem' }}>GAD-7 Score Trend</h2>
      {loading ? (
        <LoadingSpinner message="Loading GAD-7 data..." />
      ) : gadData.length > 0 ? (
        <div className="chart-container">
          <Line 
            data={formatChartData(gadData)} 
            options={{
              responsive: true,
              maintainAspectRatio: true,
              plugins: {
                legend: {
                  display: true,
                  position: 'top',
                },
                tooltip: {
                  enabled: true,
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  max: 21,
                  ticks: {
                    stepSize: 3,
                  },
                },
              },
            }}
          />
        </div>
      ) : (
        <EmptyState 
          icon="📈" 
          title="No GAD-7 Data" 
          message="Complete GAD-7 assessments to see your anxiety trend here."
        />
      )}

      {/* PHQ-9 Chart */}
      <h2 className="test-title" style={{ marginTop: '2rem' }}>PHQ-9 Score Trend</h2>
      {loading ? (
        <LoadingSpinner message="Loading PHQ-9 data..." />
      ) : phqData.length > 0 ? (
        <div className="chart-container">
          <Line 
            data={formatChartData(phqData)} 
            options={{
              responsive: true,
              maintainAspectRatio: true,
              plugins: {
                legend: {
                  display: true,
                  position: 'top',
                },
                tooltip: {
                  enabled: true,
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  max: 27,
                  ticks: {
                    stepSize: 3,
                  },
                },
              },
            }}
          />
        </div>
      ) : (
        <EmptyState 
          icon="📊" 
          title="No PHQ-9 Data" 
          message="Complete PHQ-9 assessments to see your trend here."
        />
      )}

      <h2 className="test-title" style={{ marginTop: '2rem' }}>Mood Trend</h2>
      {loading ? (
        <LoadingSpinner message="Loading mood data..." />
      ) : moodData.length > 0 ? (
        <Line
          data={formatMoodChartData(moodData)}
          options={{
            scales: {
              y: moodYAxis,
            },
          }}
        />
      ) : (
        <EmptyState 
          icon="😊" 
          title="No Mood Data" 
          message="Submit your moods to see your emotional trend here."
        />
      )}

      <button className="download-btn" onClick={downloadReport}>
        Download Report
      </button>
    </div>
    </div>
  );
};

export default MyStats;
