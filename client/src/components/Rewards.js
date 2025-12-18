// Rewards Component - Points redemption system for wellness rewards
import React, { useState, useEffect } from 'react';
import axios from 'axios'; // HTTP client for API calls
import { useToast } from '../contexts/ToastContext'; // Toast notifications
import LoadingSpinner from './LoadingSpinner'; // Loading indicator
import '../styles/Dashboard.css';

// Rewards component - Manages reward redemption
const Rewards = () => {
  const { success, error } = useToast(); // Toast notification functions
  const [rewards, setRewards] = useState([]); // All available rewards
  const [myRewards, setMyRewards] = useState([]); // Rewards user has redeemed
  const [userPoints, setUserPoints] = useState(0); // User's current points balance
  const [loading, setLoading] = useState(true); // Loading state
  const [activeTab, setActiveTab] = useState('available'); // Active tab ('available', 'affordable', 'my')
  const [redeeming, setRedeeming] = useState(null); // Currently redeeming reward ID

  // Fetch rewards and user points on component mount
  useEffect(() => {
    fetchRewards(); // Fetch all available rewards
    fetchMyRewards(); // Fetch user's redeemed rewards
    fetchUserPoints(); // Fetch user's current points
  }, []);

  // Add CSS animations for reward cards (pulse, bounce effects)
  useEffect(() => {
    if (!document.getElementById('rewards-animations')) {
      const style = document.createElement('style');
      style.id = 'rewards-animations';
      style.textContent = `
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.02); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  // Fetch all available rewards from API
  const fetchRewards = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        error('Please login to view rewards');
        setLoading(false);
        return;
      }
      
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/rewards`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.data.success) {
        setRewards(res.data.data || []);
        setUserPoints(res.data.user_points || 0);
      } else {
        setRewards([]);
        error(res.data.error || 'Failed to load rewards');
      }
    } catch (err) {
      console.error('Error fetching rewards:', err);
      console.error('Error response:', err.response?.data);
      setRewards([]);
      error(err.response?.data?.error || err.message || 'Failed to load rewards');
    } finally {
      setLoading(false);
    }
  };

  // Fetch rewards that the user has already redeemed
  const fetchMyRewards = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/rewards/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMyRewards(res.data.data || res.data || []);
    } catch (err) {
      console.error('Error fetching my rewards:', err);
    }
  };

  // Fetch user's current points balance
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

  // Handle reward redemption - Deducts points and creates redemption record
  const handleRedeem = async (rewardId) => {
    if (!window.confirm('Are you sure you want to redeem this reward?')) return;

    setRedeeming(rewardId);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/rewards/${rewardId}/redeem`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      success(`Reward redeemed successfully! Remaining points: ${res.data.data?.remaining_points || 0}`);
      fetchRewards();
      fetchMyRewards();
      fetchUserPoints();
    } catch (err) {
      error(err.response?.data?.error || 'Failed to redeem reward');
    } finally {
      setRedeeming(null);
    }
  };

  const getRewardTypeIcon = (type) => {
    const icons = {
      badge: '🏅',
      'gift-card': '🎁',
      'time-off': '🏖️',
      discount: '💰',
      recognition: '⭐',
      prize: '🎁',
      other: '🎉'
    };
    return icons[type] || '🎁';
  };

  const getRewardTypeColor = (type) => {
    const colors = {
      badge: '#FFD700',
      'gift-card': '#FF6B6B',
      'time-off': '#4ECDC4',
      discount: '#95E1D3',
      recognition: '#F38181',
      prize: '#AA96DA',
      other: '#C7CEEA'
    };
    return colors[type] || '#C7CEEA';
  };

  const formatRewardType = (type) => {
    return type.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  if (loading) return <LoadingSpinner />;

  const availableRewards = rewards.filter(r => r.available && !r.can_afford === false);
  const affordableRewards = rewards.filter(r => r.can_afford && r.available);

  return (
    <div className="wellness-container">
      <div className="wellness-header">
        <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2.5rem' }}>🎁 Rewards Store</h1>
        <p style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem', opacity: 0.9 }}>
          Redeem your wellness points for amazing rewards!
        </p>
        <div className="points-display-large" style={{
          background: 'rgba(255,255,255,0.2)',
          backdropFilter: 'blur(10px)',
          borderRadius: '12px',
          padding: '1rem 2rem',
          display: 'inline-block'
        }}>
          <span className="points-label" style={{ fontSize: '1.1rem', marginRight: '1rem' }}>
            Your Points:
          </span>
          <span className="points-value-large" style={{ 
            fontSize: '2.5rem', 
            fontWeight: 'bold',
            textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
          }}>
            {userPoints.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="tab-buttons">
        <button
          className={activeTab === 'available' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('available')}
        >
          Available Rewards ({availableRewards.length})
        </button>
        <button
          className={activeTab === 'affordable' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('affordable')}
        >
          I Can Afford ({affordableRewards.length})
        </button>
        <button
          className={activeTab === 'my' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveTab('my')}
        >
          My Rewards ({myRewards.length})
        </button>
      </div>

      <div className="rewards-grid">
        {activeTab === 'available' && (
          <>
            {availableRewards.length === 0 ? (
              <div className="empty-state">
                <p>No rewards available at the moment.</p>
              </div>
            ) : (
              availableRewards.map((reward) => (
                <div 
                  key={reward.id} 
                  className="reward-card"
                  style={{
                    border: reward.can_afford ? `2px solid ${getRewardTypeColor(reward.reward_type)}` : '2px solid #e0e0e0',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    background: reward.can_afford 
                      ? `linear-gradient(135deg, ${getRewardTypeColor(reward.reward_type)}15 0%, ${getRewardTypeColor(reward.reward_type)}05 100%)`
                      : '#f9f9f9',
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  {reward.can_afford && (
                    <div style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      background: getRewardTypeColor(reward.reward_type),
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold'
                    }}>
                      ✨ You Can Afford!
                    </div>
                  )}
                  
                  {reward.image_url && (
                    <div className="reward-image" style={{ 
                      marginBottom: '1rem',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      height: '150px',
                      background: '#f0f0f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <img src={reward.image_url} alt={reward.title} style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover' 
                      }} />
                    </div>
                  )}
                  
                  {!reward.image_url && (
                    <div style={{
                      marginBottom: '1rem',
                      borderRadius: '12px',
                      height: '120px',
                      background: `linear-gradient(135deg, ${getRewardTypeColor(reward.reward_type)} 0%, ${getRewardTypeColor(reward.reward_type)}80 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '4rem'
                    }}>
                      {getRewardTypeIcon(reward.reward_type)}
                    </div>
                  )}
                  
                  <div className="reward-header" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.75rem'
                  }}>
                    <span className="reward-type-icon" style={{ fontSize: '1.5rem' }}>
                      {getRewardTypeIcon(reward.reward_type)}
                    </span>
                    <span className="reward-type" style={{
                      background: getRewardTypeColor(reward.reward_type),
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      textTransform: 'uppercase'
                    }}>
                      {formatRewardType(reward.reward_type)}
                    </span>
                  </div>

                  <h3 className="reward-title" style={{
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                    margin: '0 0 0.5rem 0',
                    color: '#333'
                  }}>
                    {reward.title}
                  </h3>
                  <p className="reward-description" style={{
                    color: '#666',
                    marginBottom: '1rem',
                    lineHeight: '1.5',
                    fontSize: '0.9rem'
                  }}>
                    {reward.description}
                  </p>

                  <div className="reward-details" style={{
                    marginBottom: '1rem',
                    padding: '0.75rem',
                    background: 'rgba(0,0,0,0.03)',
                    borderRadius: '8px'
                  }}>
                    <div className="reward-points" style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: reward.value ? '0.5rem' : '0'
                    }}>
                      <span className="points-label" style={{ fontWeight: '600', color: '#666' }}>
                        Points Required:
                      </span>
                      <span className="points-value" style={{
                        fontSize: '1.25rem',
                        fontWeight: 'bold',
                        color: getRewardTypeColor(reward.reward_type)
                      }}>
                        {reward.points_required.toLocaleString()}
                      </span>
                    </div>
                    {reward.value && (
                      <div className="reward-value" style={{
                        fontSize: '0.9rem',
                        color: '#888',
                        fontStyle: 'italic'
                      }}>
                        💎 Value: {reward.value}
                      </div>
                    )}
                  </div>

                  {reward.remaining_stock !== 'unlimited' && reward.remaining_stock !== undefined && reward.remaining_stock > 0 && (
                    <div className="reward-stock" style={{
                      background: '#fff3cd',
                      color: '#856404',
                      padding: '0.5rem',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      marginBottom: '1rem',
                      textAlign: 'center',
                      fontWeight: '600'
                    }}>
                      ⚡ Only {reward.remaining_stock} left!
                    </div>
                  )}

                  <button
                    className={`redeem-btn ${reward.can_afford ? '' : 'disabled'}`}
                    onClick={() => handleRedeem(reward.id)}
                    disabled={!reward.can_afford || !reward.available || redeeming === reward.id}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1.5rem',
                      borderRadius: '8px',
                      border: 'none',
                      fontSize: '1rem',
                      fontWeight: '600',
                      cursor: (reward.can_afford && reward.available && redeeming !== reward.id) ? 'pointer' : 'not-allowed',
                      transition: 'all 0.3s ease',
                      background: reward.can_afford && reward.available
                        ? `linear-gradient(135deg, ${getRewardTypeColor(reward.reward_type)} 0%, ${getRewardTypeColor(reward.reward_type)}cc 100%)`
                        : '#e0e0e0',
                      color: reward.can_afford && reward.available ? 'white' : '#999',
                      boxShadow: reward.can_afford && reward.available
                        ? `0 4px 15px ${getRewardTypeColor(reward.reward_type)}40`
                        : 'none'
                    }}
                    onMouseEnter={(e) => {
                      if (reward.can_afford && reward.available && redeeming !== reward.id) {
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = `0 6px 20px ${getRewardTypeColor(reward.reward_type)}60`;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (reward.can_afford && reward.available && redeeming !== reward.id) {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = `0 4px 15px ${getRewardTypeColor(reward.reward_type)}40`;
                      }
                    }}
                  >
                    {redeeming === reward.id ? '⏳ Redeeming...' : 
                     !reward.can_afford ? `💪 Need ${(reward.points_required - userPoints).toLocaleString()} more points` :
                     !reward.available ? '❌ Out of Stock' :
                     '🎁 Redeem Now'}
                  </button>
                </div>
              ))
            )}
          </>
        )}

        {activeTab === 'affordable' && (
          <>
            {affordableRewards.length === 0 ? (
              <div className="empty-state">
                <p>You don't have enough points for any rewards yet. Keep earning points!</p>
              </div>
            ) : (
              affordableRewards.map((reward) => (
                <div 
                  key={reward.id} 
                  className="reward-card highlight"
                  style={{
                    border: `3px solid ${getRewardTypeColor(reward.reward_type)}`,
                    borderRadius: '16px',
                    padding: '1.5rem',
                    background: `linear-gradient(135deg, ${getRewardTypeColor(reward.reward_type)}20 0%, ${getRewardTypeColor(reward.reward_type)}10 100%)`,
                    boxShadow: `0 8px 25px ${getRewardTypeColor(reward.reward_type)}30`,
                    position: 'relative',
                    overflow: 'hidden',
                    animation: 'pulse 2s infinite'
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: getRewardTypeColor(reward.reward_type),
                    color: 'white',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    animation: 'bounce 1s infinite'
                  }}>
                    ⭐ Available Now!
                  </div>
                  
                  {reward.image_url && (
                    <div className="reward-image" style={{ 
                      marginBottom: '1rem',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      height: '150px',
                      background: '#f0f0f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <img src={reward.image_url} alt={reward.title} style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover' 
                      }} />
                    </div>
                  )}
                  
                  {!reward.image_url && (
                    <div style={{
                      marginBottom: '1rem',
                      borderRadius: '12px',
                      height: '120px',
                      background: `linear-gradient(135deg, ${getRewardTypeColor(reward.reward_type)} 0%, ${getRewardTypeColor(reward.reward_type)}80 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '4rem'
                    }}>
                      {getRewardTypeIcon(reward.reward_type)}
                    </div>
                  )}
                  
                  <div className="reward-header" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.75rem'
                  }}>
                    <span className="reward-type-icon" style={{ fontSize: '1.5rem' }}>
                      {getRewardTypeIcon(reward.reward_type)}
                    </span>
                    <span className="reward-type" style={{
                      background: getRewardTypeColor(reward.reward_type),
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      textTransform: 'uppercase'
                    }}>
                      {formatRewardType(reward.reward_type)}
                    </span>
                  </div>

                  <h3 className="reward-title" style={{
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                    margin: '0 0 0.5rem 0',
                    color: '#333'
                  }}>
                    {reward.title}
                  </h3>
                  <p className="reward-description" style={{
                    color: '#666',
                    marginBottom: '1rem',
                    lineHeight: '1.5',
                    fontSize: '0.9rem'
                  }}>
                    {reward.description}
                  </p>

                  <div className="reward-details" style={{
                    marginBottom: '1rem',
                    padding: '0.75rem',
                    background: 'rgba(255,255,255,0.5)',
                    borderRadius: '8px'
                  }}>
                    <div className="reward-points" style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: reward.value ? '0.5rem' : '0'
                    }}>
                      <span className="points-label" style={{ fontWeight: '600', color: '#666' }}>
                        Points Required:
                      </span>
                      <span className="points-value" style={{
                        fontSize: '1.25rem',
                        fontWeight: 'bold',
                        color: getRewardTypeColor(reward.reward_type)
                      }}>
                        {reward.points_required.toLocaleString()}
                      </span>
                    </div>
                    {reward.value && (
                      <div className="reward-value" style={{
                        fontSize: '0.9rem',
                        color: '#888',
                        fontStyle: 'italic'
                      }}>
                        💎 Value: {reward.value}
                      </div>
                    )}
                  </div>

                  <button
                    className="redeem-btn"
                    onClick={() => handleRedeem(reward.id)}
                    disabled={redeeming === reward.id}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1.5rem',
                      borderRadius: '8px',
                      border: 'none',
                      fontSize: '1rem',
                      fontWeight: '600',
                      cursor: redeeming === reward.id ? 'not-allowed' : 'pointer',
                      transition: 'all 0.3s ease',
                      background: `linear-gradient(135deg, ${getRewardTypeColor(reward.reward_type)} 0%, ${getRewardTypeColor(reward.reward_type)}cc 100%)`,
                      color: 'white',
                      boxShadow: `0 4px 15px ${getRewardTypeColor(reward.reward_type)}40`
                    }}
                    onMouseEnter={(e) => {
                      if (redeeming !== reward.id) {
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = `0 6px 20px ${getRewardTypeColor(reward.reward_type)}60`;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (redeeming !== reward.id) {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = `0 4px 15px ${getRewardTypeColor(reward.reward_type)}40`;
                      }
                    }}
                  >
                    {redeeming === reward.id ? '⏳ Redeeming...' : '🎁 Redeem Now'}
                  </button>
                </div>
              ))
            )}
          </>
        )}

        {activeTab === 'my' && (
          <>
            {myRewards.length === 0 ? (
              <div className="empty-state">
                <p>You haven't redeemed any rewards yet.</p>
              </div>
            ) : (
              myRewards.map((reward) => (
                <div 
                  key={reward.id} 
                  className="reward-card redeemed"
                  style={{
                    border: `2px solid ${getRewardTypeColor(reward.reward_type)}`,
                    borderRadius: '16px',
                    padding: '1.5rem',
                    background: `linear-gradient(135deg, ${getRewardTypeColor(reward.reward_type)}10 0%, ${getRewardTypeColor(reward.reward_type)}05 100%)`,
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  {reward.image_url && (
                    <div className="reward-image" style={{ 
                      marginBottom: '1rem',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      height: '150px',
                      background: '#f0f0f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <img src={reward.image_url} alt={reward.title} style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover' 
                      }} />
                    </div>
                  )}
                  
                  {!reward.image_url && (
                    <div style={{
                      marginBottom: '1rem',
                      borderRadius: '12px',
                      height: '120px',
                      background: `linear-gradient(135deg, ${getRewardTypeColor(reward.reward_type)} 0%, ${getRewardTypeColor(reward.reward_type)}80 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '4rem'
                    }}>
                      {getRewardTypeIcon(reward.reward_type)}
                    </div>
                  )}
                  
                  <div className="reward-header" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.75rem',
                    flexWrap: 'wrap'
                  }}>
                    <span className="reward-type-icon" style={{ fontSize: '1.5rem' }}>
                      {getRewardTypeIcon(reward.reward_type)}
                    </span>
                    <span className="reward-type" style={{
                      background: getRewardTypeColor(reward.reward_type),
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      textTransform: 'uppercase'
                    }}>
                      {formatRewardType(reward.reward_type)}
                    </span>
                    <span className={`status-badge ${reward.status}`} style={{
                      background: reward.status === 'redeemed' ? '#10b981' : 
                                 reward.status === 'pending' ? '#f59e0b' : '#6b7280',
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      textTransform: 'capitalize'
                    }}>
                      {reward.status}
                    </span>
                  </div>

                  <h3 className="reward-title" style={{
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                    margin: '0 0 0.5rem 0',
                    color: '#333'
                  }}>
                    {reward.title}
                  </h3>
                  {reward.value && (
                    <div className="reward-value" style={{
                      fontSize: '1rem',
                      color: getRewardTypeColor(reward.reward_type),
                      fontWeight: '600',
                      marginBottom: '1rem'
                    }}>
                      💎 {reward.value}
                    </div>
                  )}

                  <div className="reward-meta" style={{
                    padding: '0.75rem',
                    background: 'rgba(0,0,0,0.03)',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                    color: '#666'
                  }}>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <strong>📅 Redeemed:</strong> {new Date(reward.created_at).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </div>
                    <div style={{ marginBottom: reward.expiry_date ? '0.5rem' : '0' }}>
                      <strong>💎 Points Spent:</strong> {reward.points_spent?.toLocaleString() || 0}
                    </div>
                    {reward.expiry_date && (
                      <div style={{ color: new Date(reward.expiry_date) < new Date() ? '#ef4444' : '#666' }}>
                        <strong>⏰ Expires:</strong> {new Date(reward.expiry_date).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Rewards;
