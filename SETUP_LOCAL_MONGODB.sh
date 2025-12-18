#!/bin/bash

# Setup script for local MongoDB

echo "🗄️  Setting up Local MongoDB for Employee Wellness App"
echo "========================================================"
echo ""

# Check if MongoDB is installed
if command -v mongod &> /dev/null; then
    echo "✅ MongoDB is installed"
    mongod --version | head -n 1
else
    echo "❌ MongoDB is not installed"
    echo ""
    echo "Please install MongoDB:"
    echo "  macOS: brew install mongodb-community"
    echo "  Linux: sudo apt-get install mongodb-org"
    echo "  Windows: Download from https://www.mongodb.com/try/download/community"
    exit 1
fi

echo ""
echo "🔍 Checking MongoDB status..."

# Check if MongoDB is running
if pgrep -x "mongod" > /dev/null; then
    echo "✅ MongoDB is running"
else
    echo "⚠️  MongoDB is not running"
    echo ""
    echo "Starting MongoDB..."
    
    # Try to start MongoDB based on OS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        if command -v brew &> /dev/null; then
            brew services start mongodb-community
            echo "✅ Started MongoDB via Homebrew"
        else
            echo "❌ Homebrew not found. Please start MongoDB manually:"
            echo "   mongod --dbpath /usr/local/var/mongodb"
        fi
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        sudo systemctl start mongod
        echo "✅ Started MongoDB via systemd"
    else
        echo "⚠️  Please start MongoDB manually for your OS"
    fi
fi

echo ""
echo "🔌 Testing MongoDB connection..."

# Test connection
if mongosh --eval "db.adminCommand('ping')" --quiet &> /dev/null; then
    echo "✅ MongoDB connection successful"
else
    echo "❌ MongoDB connection failed"
    echo "   Make sure MongoDB is running and accessible"
    exit 1
fi

echo ""
echo "📝 Creating/Updating .env file..."

# Create .env file if it doesn't exist
if [ ! -f "server/.env" ]; then
    echo "Creating server/.env file..."
    cat > server/.env << EOF
# Local MongoDB Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/wellness_db

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Email Configuration (optional)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EOF
    echo "✅ Created server/.env file"
else
    echo "✅ server/.env file already exists"
    
    # Check if MONGODB_URI is set to local
    if grep -q "mongodb://localhost" server/.env || grep -q "mongodb://127.0.0.1" server/.env; then
        echo "✅ MONGODB_URI is configured for local MongoDB"
    else
        echo "⚠️  MONGODB_URI might not be set to localhost"
        echo "   Please ensure server/.env contains:"
        echo "   MONGODB_URI=mongodb://127.0.0.1:27017/wellness_db"
    fi
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Start the server: cd server && npm start"
echo "2. Check logs for: '✅ MongoDB connected to LOCAL instance'"
echo "3. Test health endpoint: curl http://localhost:5000/health"
echo ""
