// Main Dashboard Component - Central hub for all wellness features
import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar'; // Top navigation bar
import DashboardHome from '../components/DashboardHome'; // Home page content
import MyTests from '../components/MyTests'; // Mental health assessments (GAD-7, PHQ-9)
import MyStats from '../components/MyStats'; // Statistics and charts
import MyHealth from '../components/MyHealth'; // Health exercises and tips
import Challenges from '../components/Challenges'; // Wellness challenges
import Activities from '../components/Activities'; // Activity logging
import Resources from '../components/Resources'; // Articles, videos, guides
import Sessions from '../components/Sessions'; // Wellness session booking
import Leaderboard from '../components/Leaderboard'; // Rankings and competition
import Rewards from '../components/Rewards'; // Points redemption
import AdminWellness from '../components/AdminWellness'; // Admin wellness management
import { useToast } from '../contexts/ToastContext'; // Toast notifications
import '../styles/Dashboard.css';
import axios from 'axios';

const Dashboard = () => {
  const { success, error } = useToast(); // Toast notification functions
  const [activeTab, setActiveTab] = useState('home'); // Current active page/tab
  const [userName, setUserName] = useState(''); // Logged-in user's name
  const [morningMoodTime, setMorningMoodTime] = useState(''); // Morning mood reminder time
  const [eveningMoodTime, setEveningMoodTime] = useState(''); // Evening mood reminder time
  const [waterReminderTime, setWaterReminderTime] = useState(''); // Water reminder time
  const [postureReminderTime, setPostureReminderTime] = useState(''); // Posture reminder time
  const [showMoodPopup, setShowMoodPopup] = useState(false); // Show/hide mood popup
  const [userRole, setUserRole] = useState('employee'); // User role (employee/admin)

  const lastPopupShownRef = useRef(''); // Track last shown popup to prevent duplicates

  // Fetch user information and reminder settings on component mount
  useEffect(() => {
    // Fetch current user's name and role from API
    const fetchUserName = async () => {
      const token = localStorage.getItem('token');
      console.log('📦 Token being used:', token ? 'Present' : 'Missing');
      console.log('📦 API URL:', process.env.REACT_APP_API_URL || 'http://localhost:5001');

      if (!token) {
        console.warn('⚠️ No token found in localStorage');
        return;
      }

      try {
        // Verify server is reachable
        const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5001';
        await axios.get(`${apiUrl}/health`, { timeout: 3000 });
        
        const res = await axios.get(`${apiUrl}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        });
        console.log('✅ Username response:', res.data);
        setUserName(res.data.name);
        setUserRole(res.data.role || 'employee');
      } catch (error) {
        console.error('❌ Failed to fetch user name:', error.message);
        if (error.code === 'ERR_NETWORK' || error.message.includes('ERR_CONNECTION_REFUSED')) {
          console.error('❌ Server connection refused - make sure backend is running on port 5001');
        }
      }
    };

    // Fetch reminder settings (mood popups, water, posture reminders)
    const fetchReminderTimes = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/admin/reminder-settings`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const times = res.data;

        // Set mood reminder times
        setMorningMoodTime(times.mood_popup_1);
        setEveningMoodTime(times.mood_popup_2);

        // Helper function to calculate future time
        const now = new Date();
        const addMinutes = (m) => {
          const newTime = new Date(now.getTime() + m * 60000);
          return newTime.toTimeString().slice(0, 5);
        };

        // Calculate water and posture reminder times based on intervals
        if (times.water_interval_minutes)
          setWaterReminderTime(addMinutes(times.water_interval_minutes));
        if (times.posture_interval_minutes)
          setPostureReminderTime(addMinutes(times.posture_interval_minutes));
      } catch (err) {
        console.error('Failed to fetch reminder times:', err);
      }
    };

    fetchUserName();
    fetchReminderTimes();
  }, []);

  // Check time every minute and trigger reminders when scheduled time matches
  useEffect(() => {
    if (
      !morningMoodTime &&
      !eveningMoodTime &&
      !waterReminderTime &&
      !postureReminderTime
    ) return;

    const interval = setInterval(() => {
      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 5); // "HH:mm"

      const reminders = [
        { time: morningMoodTime, type: 'morning-mood', action: () => setShowMoodPopup(true) },
        { time: eveningMoodTime, type: 'evening-mood', action: () => setShowMoodPopup(true) },
        { time: waterReminderTime, type: 'water', action: () => success('💧 Time to drink water!') },
        { time: postureReminderTime, type: 'posture', action: () => success('🪑 Time to check your posture!') },
      ];

      reminders.forEach(({ time, type, action }) => {
        if (currentTime === time && lastPopupShownRef.current !== `${type}-${currentTime}`) {
          action();
          lastPopupShownRef.current = `${type}-${currentTime}`;
        }
      });
    }, 60000); // 1 minute

    return () => clearInterval(interval);
  }, [morningMoodTime, eveningMoodTime, waterReminderTime, postureReminderTime]);

  // Render the appropriate component based on active tab selection
  const renderTab = () => {
    switch (activeTab) {
      case 'home':
        return <DashboardHome userName={userName} />;
      case 'mytests':
        return <MyTests />;
      case 'mystats':
        return <MyStats />;
      case 'myhealth':
        return <MyHealth />;
      case 'challenges':
        return <Challenges />;
      case 'activities':
        return <Activities />;
      case 'resources':
        return <Resources />;
      case 'sessions':
        return <Sessions />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'rewards':
        return <Rewards />;
      case 'adminwellness':
        return <AdminWellness />;
      default:
        return <DashboardHome userName={userName} />;
    }
  };

  return (
    <div className="dashboard-container">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} userName={userName} userRole={userRole} />
      <div className="dashboard-content">{renderTab()}</div>

      {showMoodPopup && (
        <div className="mood-popup-overlay">
          <div className="mood-popup-content">
            <h3>How are you feeling right now?</h3>
            <div className="emoji-options">
              {['😄', '🙂', '😐', '😔', '😡'].map((emoji) => (
                <button
                  key={emoji}
                  className="emoji-button"
                 onClick={async () => {
  try {
    const token = localStorage.getItem('token');
    await axios.post(
      `${process.env.REACT_APP_API_URL}/api/mood`,
      { mood: emoji },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    success('Mood recorded successfully!');
  } catch (err) {
    error(err.response?.data?.msg || 'Failed to save mood');
  } finally {
    setShowMoodPopup(false);
  }
}}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
