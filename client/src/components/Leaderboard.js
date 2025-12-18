import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useToast } from '../contexts/ToastContext';
import LoadingSpinner from './LoadingSpinner';
import '../styles/Dashboard.css';

const Leaderboard = () => {
  const { error } = useToast();
  const [leaderboard, setLeaderboard] = useState([]);
  const [userRank, setUserRank] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('points');
  const [period, setPeriod] = useState('all');

  useEffect(() => {
    fetchLeaderboard();
  }, [activeTab, period]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        error('Please login to view leaderboard');
        setLoading(false);
        return;
      }

      let url = '';
      
      if (activeTab === 'points') {
        url = `${process.env.REACT_APP_API_URL}/api/leaderboard/points?period=${period}`;
      } else if (activeTab === 'activities') {
        url = `${process.env.REACT_APP_API_URL}/api/leaderboard/activities?period=${period}`;
      }

      if (url) {
        const res = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.data.success) {
          const data = res.data.data || res.data;
          const sortedLeaderboard = (data.leaderboard || []).map((entry, index) => ({
            ...entry,
            rank: entry.rank || index + 1
          })).sort((a, b) => {
            const aPoints = a.points || a.period_points || a.total_points_earned || 0;
            const bPoints = b.points || b.period_points || b.total_points_earned || 0;
            return bPoints - aPoints;
          }).map((entry, index) => ({
            ...entry,
            rank: index + 1
          }));
          setLeaderboard(sortedLeaderboard);
          setUserRank(data.user_rank || null);
          
          // Get current user ID
          const meRes = await axios.get(`${process.env.REACT_APP_API_URL}/api/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (meRes.data.success) {
            setCurrentUserId(meRes.data.data?._id || meRes.data.data?.id || meRes.data.user?.id);
          }
        } else {
          setLeaderboard([]);
          setUserRank(null);
        }
      }
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      console.error('Error details:', err.response?.data || err.message);
      setLeaderboard([]);
      setUserRank(null);
      error(err.response?.data?.error || 'Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="wellness-container">
      <div className="wellness-header">
        <h1>Leaderboard</h1>
        <p>See how you rank among your colleagues!</p>
        {userRank && (
          <div className="user-rank-display">
            <span className="rank-label">Your Rank:</span>
            <span className="rank-value">#{userRank}</span>
          </div>
        )}
      </div>

      <div className="leaderboard-tabs">
        <button
          className={activeTab === 'points' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('points')}
        >
          Points Leaderboard
        </button>
        <button
          className={activeTab === 'activities' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('activities')}
        >
          Activity Leaderboard
        </button>
      </div>

      {activeTab === 'points' && (
        <div className="period-selector">
          <label>Period:</label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="period-select"
          >
            <option value="all">All Time</option>
            <option value="month">This Month</option>
            <option value="week">This Week</option>
          </select>
        </div>
      )}

      <div className="leaderboard-table">
        <div className="leaderboard-header">
          <div className="rank-col">Rank</div>
          <div className="name-col">Name</div>
          <div className="points-col">
            {activeTab === 'points' ? 'Points' : 'Activities'}
          </div>
        </div>

        {leaderboard.length === 0 ? (
          <div className="empty-state">
            <p>No leaderboard data available.</p>
          </div>
        ) : (
          leaderboard.map((entry, index) => {
            const entryUserId = entry.id || entry.user_id || entry._id;
            const isCurrentUser = currentUserId && (entryUserId === currentUserId || entryUserId?.toString() === currentUserId?.toString());
            return (
            <div
              key={entry.id || entry.user_id || index}
              className={`leaderboard-row ${isCurrentUser ? 'user-row' : ''}`}
            >
              <div className="rank-col">
                <span className="rank-number">{getRankIcon(entry.rank || index + 1)}</span>
              </div>
              <div className="name-col">
                <div className="user-name">{entry.name || entry.email || 'Anonymous'}</div>
                {entry.email && entry.name && (
                  <div className="user-email">{entry.email}</div>
                )}
              </div>
              <div className="points-col">
                {activeTab === 'points' ? (
                  <span className="points-value">
                    {entry.points?.toLocaleString() || 
                     entry.period_points?.toLocaleString() || 
                     entry.total_points_earned?.toLocaleString() || 
                     '0'}
                  </span>
                ) : (
                  <span className="points-value">
                    {entry.count?.toLocaleString() || '0'}
                  </span>
                )}
              </div>
            </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
