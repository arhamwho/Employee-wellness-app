#!/bin/bash

# Script to start the server with proper error checking

echo "🚀 Starting Employee Wellness Backend Server..."
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  npm install
fi

# Check if .env exists
if [ ! -f ".env" ]; then
  echo "⚠️  Warning: .env file not found"
  echo "   Creating default .env..."
  cat > .env << EOF
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/wellness_db
JWT_SECRET=your-super-secret-jwt-key-change-in-production
NODE_ENV=development
EOF
  echo "   ✅ Created .env file. Please update with your values."
fi

# Check MongoDB connection
echo "🔍 Checking MongoDB..."
if command -v mongosh &> /dev/null; then
  mongosh --eval "db.adminCommand('ping')" --quiet &> /dev/null
  if [ $? -eq 0 ]; then
    echo "   ✅ MongoDB is running"
  else
    echo "   ⚠️  MongoDB might not be running"
    echo "   Start with: brew services start mongodb-community"
  fi
else
  echo "   ⚠️  mongosh not found, skipping MongoDB check"
fi

echo ""
echo "🎯 Starting server..."
echo ""

# Start the server
node server.js
