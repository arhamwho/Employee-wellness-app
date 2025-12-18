// Main Server File - Express.js backend setup and configuration
console.log("SERVER FILE LOADED");

const express = require('express'); // Web framework for Node.js
const cors = require('cors'); // Cross-Origin Resource Sharing middleware
const mongoose = require('mongoose'); // MongoDB ODM (Object Data Modeling)
require('dotenv').config(); // Load environment variables
const connectDB = require('./db'); // Database connection module

const app = express(); // Initialize Express application

// ============================================
// MIDDLEWARE SETUP - Configure request handling
// ============================================
// CORS: Allow cross-origin requests from frontend
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // List of allowed origins
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001',
      process.env.FRONTEND_URL
    ].filter(Boolean); // Remove undefined values
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      // Allow any localhost port for development
      if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' })); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // Parse URL-encoded bodies

// Request logging middleware - Log all incoming requests
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  if (req.method === 'POST' || req.method === 'PUT') {
    console.log('   Body:', JSON.stringify(req.body, null, 2).substring(0, 200));
  }
  next();
});

// ============================================
// HEALTH CHECK ENDPOINTS - Server status monitoring
// ============================================
// Basic health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    success: true,
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    routes: [
      '/api/auth',
      '/api/assessment',
      '/api/questions',
      '/api/mood',
      '/api/challenges',
      '/api/activities',
      '/api/resources',
      '/api/sessions',
      '/api/leaderboard',
      '/api/rewards',
      '/api/admin'
    ]
  });
});

// ============================================
// GLOBAL ERROR HANDLER MIDDLEWARE (before routes)
// ============================================
app.use((err, req, res, next) => {
  console.error('❌ Global Error Handler:', err);
  console.error('   Stack:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ============================================
// LOAD ROUTES - Import all API route modules
// ============================================
let authRoutes, assessmentRoutes, questionRoutes, moodRoutes;
let adminRoutes, adminStatsRoute, challengeRoutes, activityRoutes;
let resourceRoutes, sessionRoutes, leaderboardRoutes, rewardRoutes, adminWellnessRoutes;

// Dynamically load all route modules
try {
  console.log('📦 Loading route modules...');
  authRoutes = require('./routes/auth');
  console.log('   ✓ auth');
  assessmentRoutes = require('./routes/assessment');
  console.log('   ✓ assessment');
  questionRoutes = require('./routes/questions');
  console.log('   ✓ questions');
  moodRoutes = require('./routes/mood');
  console.log('   ✓ mood');
  adminRoutes = require('./routes/admin');
  console.log('   ✓ admin');
  adminStatsRoute = require('./routes/adminStats');
  console.log('   ✓ adminStats');
  challengeRoutes = require('./routes/challenges');
  console.log('   ✓ challenges');
  activityRoutes = require('./routes/activities');
  console.log('   ✓ activities - Route module loaded');
  console.log('   ✓ activities - Type:', typeof activityRoutes);
  console.log('   ✓ activities - Has router:', typeof activityRoutes === 'function');
  resourceRoutes = require('./routes/resources');
  console.log('   ✓ resources');
  sessionRoutes = require('./routes/sessions');
  console.log('   ✓ sessions');
  leaderboardRoutes = require('./routes/leaderboard');
  console.log('   ✓ leaderboard');
  rewardRoutes = require('./routes/rewards');
  console.log('   ✓ rewards');
  adminWellnessRoutes = require('./routes/adminWellness');
  console.log('   ✓ adminWellness');
  console.log('✅ All routes loaded successfully\n');
} catch (err) {
  console.error('❌ Error loading routes:', err);
  console.error('   Stack:', err.stack);
  process.exit(1);
}

// ============================================
// MOUNT API ROUTES - Attach routes to Express app
// ============================================
console.log("REGISTERING ROUTES");
console.log('🔗 Mounting API routes...');
app.use('/api/auth', authRoutes);
console.log('   ✓ /api/auth');
app.use('/api/assessment', assessmentRoutes);
console.log('   ✓ /api/assessment');
app.use('/api/questions', questionRoutes);
console.log('   ✓ /api/questions');
app.use('/api/mood', moodRoutes);
console.log('   ✓ /api/mood');
app.use('/api/admin/stats', adminStatsRoute); // More specific route first
console.log('   ✓ /api/admin/stats');
app.use('/api/admin/wellness', adminWellnessRoutes); // More specific route first
console.log('   ✓ /api/admin/wellness');
app.use('/api/admin', adminRoutes);
console.log('   ✓ /api/admin');
app.use('/api/challenges', challengeRoutes);
console.log('   ✓ /api/challenges');
app.use('/api/activities', activityRoutes);
console.log('   ✓ /api/activities - Route MOUNTED');
console.log('   ✓ /api/activities - activityRoutes type:', typeof activityRoutes);
resourceRoutes = require('./routes/resources');
app.use('/api/resources', resourceRoutes);
console.log('   ✓ /api/resources');
app.use('/api/sessions', sessionRoutes);
console.log('   ✓ /api/sessions');
app.use('/api/leaderboard', leaderboardRoutes);
console.log('   ✓ /api/leaderboard');
app.use('/api/rewards', rewardRoutes);
console.log('   ✓ /api/rewards');
console.log('✅ All routes mounted successfully\n');

// ============================================
// 404 HANDLER
// ============================================
app.use((req, res) => {
  console.error(`❌ 404 - Route not found: ${req.method} ${req.path}`);
  console.error(`   Available routes: /api/health`);
  res.status(404).json({ 
    success: false,
    error: 'Route not found',
    path: req.path,
    method: req.method,
    hint: 'Check /api/health for available routes'
  });
});

// ============================================
// SERVER INITIALIZATION - Start Express server
// ============================================
const PORT = process.env.PORT || 5001; // Server port (default: 5001)

// Initialize and start the server
async function startServer() {
  try {
    // Connect to MongoDB FIRST
    console.log('🔌 Connecting to MongoDB...');
    await connectDB();
    console.log('✅ MongoDB connection established\n');

    // Start HTTP server AFTER MongoDB is connected
    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log('='.repeat(60));
      console.log('🚀 SERVER STARTED SUCCESSFULLY');
      console.log('='.repeat(60));
      console.log(`📡 Port: ${PORT}`);
      console.log(`🌐 Health Check: http://localhost:${PORT}/health`);
      console.log(`🔗 API Health: http://localhost:${PORT}/api/health`);
      console.log(`📋 API Base URL: http://localhost:${PORT}/api`);
      console.log(`🗄️  MongoDB: ${mongoose.connection.readyState === 1 ? '✅ Connected' : '❌ Disconnected'}`);
      console.log(`📊 Database: ${mongoose.connection.name || 'N/A'}`);
      console.log('='.repeat(60));
      console.log('\n✅ Backend is ready to accept requests!\n');
      console.log(`✅ TEST: http://localhost:${PORT}/api/activities`);
    });

    // Handle server errors
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use.`);
        console.error(`   Please use a different port or stop the process using port ${PORT}`);
        console.error(`   To find the process: lsof -i :${PORT}`);
        process.exit(1);
      } else {
        console.error('❌ Server error:', err);
        process.exit(1);
      }
    });

    // Handle graceful shutdown
    process.on('SIGTERM', async () => {
      console.log('\n⚠️  SIGTERM received, shutting down gracefully...');
      server.close(() => {
        console.log('✅ HTTP server closed');
        mongoose.connection.close(false, () => {
          console.log('✅ MongoDB connection closed');
          process.exit(0);
        });
      });
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    console.error('   Error:', error.message);
    console.error('   Stack:', error.stack);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err);
  console.error('   Stack:', err.stack);
  // Don't exit in production
  if (process.env.NODE_ENV === 'development') {
    process.exit(1);
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  console.error('   Stack:', err.stack);
  process.exit(1);
});

// Start the server
startServer();
