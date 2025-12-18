import React, { useState, useEffect } from 'react';
import '../styles/Dashboard.css';

const MyHealth = () => {
  const [phase, setPhase] = useState('Inhale');
  const [count, setCount] = useState(4);
  const [duration, setDuration] = useState(4);
  const [started, setStarted] = useState(false);
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [showTip, setShowTip] = useState(null);

  useEffect(() => {
    if (!started) return;

    const interval = setInterval(() => {
      if (count === 0) {
        if (phase === 'Inhale') {
          setPhase('Hold');
          setCount(4);
          setDuration(4);
        } else if (phase === 'Hold') {
          setPhase('Exhale');
          setCount(6);
          setDuration(6);
        } else {
          setPhase('Inhale');
          setCount(4);
          setDuration(4);
        }
      } else {
        setCount(prev => prev - 1);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [count, phase, started]);

  const handleStart = () => {
    setStarted(true);
    setPhase('Inhale');
    setCount(4);
    setDuration(4);
  };

  const handleStop = () => {
    setStarted(false);
    setPhase('Inhale');
    setCount(4);
    setDuration(4);
  };

  const healthTips = [
    {
      icon: '💧',
      title: 'Stay Hydrated',
      description: 'Drink 8-10 glasses of water daily. Proper hydration improves focus, energy, and overall health.',
      tips: ['Keep a water bottle at your desk', 'Set hourly hydration reminders', 'Drink water before meals']
    },
    {
      icon: '🚶',
      title: 'Take Regular Walks',
      description: 'Walk for 5-10 minutes every hour. Movement improves circulation and reduces back pain.',
      tips: ['Use stairs instead of elevators', 'Take walking breaks during calls', 'Park farther from the office']
    },
    {
      icon: '🧘',
      title: 'Practice Mindfulness',
      description: 'Take 5-minute mindfulness breaks. Reduces stress and improves mental clarity.',
      tips: ['Try meditation apps', 'Practice deep breathing', 'Take nature breaks']
    },
    {
      icon: '🥗',
      title: 'Eat Nutritious Meals',
      description: 'Choose whole foods over processed snacks. Balanced nutrition fuels your body and mind.',
      tips: ['Plan meals in advance', 'Include fruits and vegetables', 'Avoid skipping breakfast']
    },
    {
      icon: '😴',
      title: 'Prioritize Sleep',
      description: 'Aim for 7-9 hours of quality sleep. Good sleep improves mood, memory, and immunity.',
      tips: ['Maintain a consistent sleep schedule', 'Avoid screens before bedtime', 'Create a relaxing bedtime routine']
    },
    {
      icon: '💪',
      title: 'Desk Stretches',
      description: 'Perform simple stretches every 30 minutes. Prevents muscle stiffness and improves flexibility.',
      tips: ['Neck rolls and shoulder shrugs', 'Wrist and ankle circles', 'Standing forward bends']
    },
    {
      icon: '🌿',
      title: 'Reduce Stress',
      description: 'Manage stress through healthy coping strategies. Lower stress improves overall well-being.',
      tips: ['Practice time management', 'Learn to say no', 'Engage in hobbies you enjoy']
    },
    {
      icon: '☀️',
      title: 'Get Sunlight',
      description: 'Spend 15-20 minutes in sunlight daily. Sunlight boosts vitamin D and improves mood.',
      tips: ['Take lunch breaks outside', 'Open curtains for natural light', 'Morning sunlight is most beneficial']
    }
  ];

  return (
    <div className="wellness-container">
      <div className="wellness-header">
        <h1>Your Health & Wellness</h1>
        <p>Take care of your body and mind with these simple practices</p>
      </div>
    <div className="health-main-container">

      <div className="health-section-container">
        {/* Breathing Exercise */}
        <div className="health-card breathing-card">
          <div className="health-card-icon">🫁</div>
          <h2 className="health-card-title">Breathing Exercise</h2>
          <p className="health-card-description">Follow the breathing rhythm below to reduce stress and improve focus</p>

          <div
            className={`breathing-circle ${phase.toLowerCase()}`}
            style={{
              transition: `transform ${duration}s ease-in-out`
            }}
          >
            <span className="phase-label">{phase}</span>
            <span className="timer">{count}</span>
          </div>

          {!started ? (
            <button className="health-action-btn start-btn" onClick={handleStart}>
              Start Breathing
            </button>
          ) : (
            <button className="health-action-btn stop-btn" onClick={handleStop}>
              Stop
            </button>
          )}
        </div>

        {/* Posture Exercise */}
        <div className="health-card posture-card">
          <div className="health-card-icon">🧍</div>
          <h2 className="health-card-title">Posture Exercise</h2>
          <p className="health-card-description">Straighten your back, roll your shoulders slowly, and relax your neck</p>
          <div className="posture-animation">🧍‍♂️↕️💺</div>
          <p className="health-tip">Repeat every 30 mins for better spinal health</p>
        </div>

        {/* Eye Rest Exercise */}
        <div className="health-card eye-card">
          <div className="health-card-icon">👁️</div>
          <h2 className="health-card-title">Eye Rest Exercise</h2>
          <p className="health-card-description">
            Follow the 20-20-20 rule: every 20 minutes, look at something 20 feet away for 20 seconds
          </p>
          <div className="eye-animation">👁️</div>
          <p className="health-tip">Blink gently and relax your focus</p>
        </div>

        {/* Water Tracker */}
        <div className="health-card water-card">
          <div className="health-card-icon">💧</div>
          <h2 className="health-card-title">Hydration Tracker</h2>
          <p className="health-card-description">Track your daily water intake</p>
          <div className="water-tracker">
            <div className="water-glasses">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className={`water-glass ${i < waterGlasses ? 'filled' : ''}`}
                  onClick={() => setWaterGlasses(i + 1)}
                >
                  🥤
                </div>
              ))}
            </div>
            <p className="water-count">{waterGlasses} / 8 glasses</p>
            <button className="health-action-btn" onClick={() => setWaterGlasses(Math.min(8, waterGlasses + 1))}>
              Add Glass
            </button>
          </div>
        </div>
      </div>

      {/* Health Tips Grid */}
      <div className="health-tips-section">
        <h2 className="health-section-title">Health Improvement Tips</h2>
        <div className="health-tips-grid">
          {healthTips.map((tip, index) => (
            <div
              key={index}
              className={`health-tip-card ${showTip === index ? 'expanded' : ''}`}
              onClick={() => setShowTip(showTip === index ? null : index)}
            >
              <div className="tip-icon">{tip.icon}</div>
              <h3 className="tip-title">{tip.title}</h3>
              <p className="tip-description">{tip.description}</p>
              {showTip === index && (
                <div className="tip-details">
                  <ul className="tip-list">
                    {tip.tips.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="tip-indicator">{showTip === index ? '▼' : '▶'}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
    </div>
  );
};

export default MyHealth;
