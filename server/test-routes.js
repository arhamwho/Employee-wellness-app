// Quick test script to verify all routes are properly loaded
const express = require('express');
const app = express();

console.log('Testing route loading...\n');

try {
  const leaderboardRoutes = require('./routes/leaderboard');
  console.log('✅ Leaderboard routes loaded');
  console.log('   Routes:', leaderboardRoutes.stack?.map(r => r.route?.path || 'N/A').join(', ') || 'No routes found');
  
  const authRoutes = require('./routes/auth');
  console.log('✅ Auth routes loaded');
  
  const challengeRoutes = require('./routes/challenges');
  console.log('✅ Challenge routes loaded');
  
  const activityRoutes = require('./routes/activities');
  console.log('✅ Activity routes loaded');
  
  const sessionRoutes = require('./routes/sessions');
  console.log('✅ Session routes loaded');
  
  const rewardRoutes = require('./routes/rewards');
  console.log('✅ Reward routes loaded');
  
  const resourceRoutes = require('./routes/resources');
  console.log('✅ Resource routes loaded');
  
  console.log('\n✅ All routes loaded successfully!');
} catch (err) {
  console.error('❌ Error loading routes:', err);
  process.exit(1);
}
