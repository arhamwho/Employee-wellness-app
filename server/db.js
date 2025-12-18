// Database Connection Module - Connects to local MongoDB instance
const mongoose = require('mongoose'); // MongoDB ODM
require('dotenv').config(); // Load environment variables

// LOCAL MongoDB Configuration - No cluster/Atlas connections allowed
const DATABASE_NAME = 'wellness_db'; // Database name
const LOCAL_MONGO_URI = `mongodb://127.0.0.1:27017/${DATABASE_NAME}`; // Local MongoDB connection string

// Get MongoDB URI from environment, but enforce local only (for security)
let MONGODB_URI = process.env.MONGODB_URI || LOCAL_MONGO_URI;

// Strict validation: Reject any Atlas/cluster connection strings
if (MONGODB_URI.includes('mongodb+srv://') || 
    MONGODB_URI.includes('cluster') || 
    MONGODB_URI.includes('mongodb.net') ||
    MONGODB_URI.includes('atlas')) {
  console.warn('⚠️  WARNING: Cluster/Atlas connection string detected. Using local MongoDB instead.');
  MONGODB_URI = LOCAL_MONGO_URI;
}

// Ensure connection is to localhost/127.0.0.1
if (!MONGODB_URI.includes('127.0.0.1') && !MONGODB_URI.includes('localhost')) {
  console.warn('⚠️  WARNING: Connection string does not point to localhost. Using local MongoDB instead.');
  MONGODB_URI = LOCAL_MONGO_URI;
}

// If connection string doesn't include a database name, append it
// Handles cases like: mongodb://localhost:27017 (without /database_name)
if (MONGODB_URI.match(/mongodb:\/\/[^\/]+$/)) {
  // Connection string ends with host:port, no database specified
  MONGODB_URI = `${MONGODB_URI}/${DATABASE_NAME}`;
  console.log(`📝 Database name appended: ${MONGODB_URI}`);
}

// Connect to LOCAL MongoDB instance - Establishes database connection
const connectDB = async () => {
  console.log(`🔌 Connecting to LOCAL MongoDB...`);
  console.log(`   URI: ${MONGODB_URI}`);
  console.log(`   Database: ${DATABASE_NAME}`);
  
  try {
    const conn = await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    
    // Verify connection is local
    const host = conn.connection.host;
    const port = conn.connection.port;
    const dbName = conn.connection.name;
    
    if (host !== '127.0.0.1' && host !== 'localhost') {
      console.warn(`⚠️  WARNING: Connected to ${host}, expected 127.0.0.1 or localhost`);
    }
    
    console.log(`✅ MongoDB connected to LOCAL instance`);
    console.log(`   Host: ${host}`);
    console.log(`   Port: ${port}`);
    console.log(`   Database: ${dbName}`);
    console.log(`   Ready for local development`);
    
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    console.error(`   Attempted URI: ${MONGODB_URI}`);
    console.error(`\n💡 Make sure MongoDB is running locally:`);
    console.error(`   macOS: brew services start mongodb-community`);
    console.error(`   Linux: sudo systemctl start mongod`);
    console.error(`   Windows: net start MongoDB`);
    console.error(`   Or run: mongod --dbpath /path/to/data\n`);
    
    if (process.env.NODE_ENV === 'development') {
      console.error('⚠️  Server will continue but database operations may fail');
    }
    throw error;
  }
};

// Handle connection events
mongoose.connection.on('disconnected', () => {
  console.log('⚠️  MongoDB disconnected from local instance');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB error:', err);
});

mongoose.connection.on('reconnected', () => {
  console.log('✅ MongoDB reconnected to local instance');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed through app termination');
  process.exit(0);
});

module.exports = connectDB;
