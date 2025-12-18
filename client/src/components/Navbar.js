// Navbar Component - Top navigation bar with tabs and user menu
import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext'; // Theme context for dark/light mode
import '../styles/Dashboard.css';

// Navbar component - Main navigation with tabs, logo, and user menu
const Navbar = ({ activeTab, userName, handleLogout, setActiveTab, userRole = 'employee' }) => {
  const { isDarkMode, toggleTheme } = useTheme(); // Theme state and toggle function
  const [showDropdown, setShowDropdown] = useState(false); // Show/hide user dropdown menu
  const dropdownRef = useRef(null); // Reference to dropdown element
  const navCenterRef = useRef(null); // Reference to navigation center (for scroll indicators)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Show scroll indicators when navigation tabs overflow (mobile/tablet)
  useEffect(() => {
    const navCenter = navCenterRef.current;
    if (!navCenter) return;

    // Update scroll indicators based on scroll position
    const updateScrollIndicators = () => {
      const { scrollLeft, scrollWidth, clientWidth } = navCenter;
      navCenter.classList.toggle('scrollable-left', scrollLeft > 0);
      navCenter.classList.toggle('scrollable-right', scrollLeft < scrollWidth - clientWidth - 1);
    };

    updateScrollIndicators();
    navCenter.addEventListener('scroll', updateScrollIndicators);
    window.addEventListener('resize', updateScrollIndicators);

    return () => {
      navCenter.removeEventListener('scroll', updateScrollIndicators);
      window.removeEventListener('resize', updateScrollIndicators);
    };
  }, [activeTab]);

  return (
    <nav className="navbar">
      <div className="navbar-left" style={{ display: 'flex', alignItems: 'center' }}>
        <img
          src="/logo.png"
          alt="Tata Steel Foundation"
          style={{
            height: '60px',
            width: 'auto',
            backgroundColor: 'white',
            borderRadius: '6px',
            padding: '4px',
            marginRight: '0.8rem',
          }}
        />
        <h1 className="navbar-logo">Employee Wellness App</h1>
      </div>

      {activeTab !== 'login' && (
        <div className="navbar-center" ref={navCenterRef}>
          <button
            className={activeTab === 'home' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setActiveTab && setActiveTab('home')}
            title="Home"
          >
            <span className="nav-icon">🏠</span>
            <span className="nav-text">Home</span>
          </button>
          <button
            className={activeTab === 'mytests' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setActiveTab && setActiveTab('mytests')}
            title="My Tests"
          >
            <span className="nav-icon">📋</span>
            <span className="nav-text">My Tests</span>
          </button>
          <button
            className={activeTab === 'mystats' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setActiveTab && setActiveTab('mystats')}
            title="My Stats"
          >
            <span className="nav-icon">📊</span>
            <span className="nav-text">My Stats</span>
          </button>
          <button
            className={activeTab === 'myhealth' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setActiveTab && setActiveTab('myhealth')}
            title="My Health"
          >
            <span className="nav-icon">💚</span>
            <span className="nav-text">My Health</span>
          </button>
          <button
            className={activeTab === 'challenges' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setActiveTab && setActiveTab('challenges')}
            title="Challenges"
          >
            <span className="nav-icon">🎯</span>
            <span className="nav-text">Challenges</span>
          </button>
          <button
            className={activeTab === 'activities' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setActiveTab && setActiveTab('activities')}
            title="Activities"
          >
            <span className="nav-icon">🏃</span>
            <span className="nav-text">Activities</span>
          </button>
          <button
            className={activeTab === 'resources' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setActiveTab && setActiveTab('resources')}
            title="Resources"
          >
            <span className="nav-icon">📚</span>
            <span className="nav-text">Resources</span>
          </button>
          <button
            className={activeTab === 'sessions' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setActiveTab && setActiveTab('sessions')}
            title="Sessions"
          >
            <span className="nav-icon">🧘</span>
            <span className="nav-text">Sessions</span>
          </button>
          <button
            className={activeTab === 'leaderboard' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setActiveTab && setActiveTab('leaderboard')}
            title="Leaderboard"
          >
            <span className="nav-icon">🏆</span>
            <span className="nav-text">Leaderboard</span>
          </button>
          <button
            className={activeTab === 'rewards' ? 'nav-tab active' : 'nav-tab'}
            onClick={() => setActiveTab && setActiveTab('rewards')}
            title="Rewards"
          >
            <span className="nav-icon">🎁</span>
            <span className="nav-text">Rewards</span>
          </button>
          {userRole === 'admin' && (
            <button
              className={activeTab === 'adminwellness' ? 'nav-tab active' : 'nav-tab'}
              onClick={() => setActiveTab && setActiveTab('adminwellness')}
              title="Admin Wellness"
            >
              <span className="nav-icon">⚙️</span>
              <span className="nav-text">Admin</span>
            </button>
          )}
        </div>
      )}

      <div className="navbar-right">
        {activeTab !== 'login' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                border: 'none',
                borderRadius: '8px',
                padding: '0.5rem',
                cursor: 'pointer',
                fontSize: '1.2rem',
                color: 'white',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px'
              }}
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
            <div className="profile-menu-container" ref={dropdownRef}>
              <span className="greeting">Hi, {userName?.split(' ')[0]}</span>
              <button
                className="dropdown-toggle"
                onClick={() => setShowDropdown((prev) => !prev)}
              >
                ☰
              </button>

              {showDropdown && (
                <div className="dropdown-content">
                  <button onClick={() => window.location.href = '/profile'}>My Profile</button>
                  <button onClick={() => {
                    localStorage.removeItem('token');
                    window.location.href = '/';
                  }}>
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
