# 🗄️ Local MongoDB Configuration

## ✅ Configuration Complete

The backend is now configured to use **LOCAL MongoDB ONLY** - no cluster or Atlas connections.

## 📋 Connection Details

- **Host**: `127.0.0.1` (localhost)
- **Port**: `27017` (default MongoDB port)
- **Database**: `wellness_db`
- **Connection String**: `mongodb://127.0.0.1:27017/wellness_db`

## 🔒 Security Features

The backend now:
- ✅ **Rejects** any `mongodb+srv://` connection strings
- ✅ **Rejects** any connection strings containing `cluster`, `atlas`, or `mongodb.net`
- ✅ **Forces** localhost/127.0.0.1 connections only
- ✅ **Validates** connection is local before proceeding
- ✅ **Logs** clear messages when connected to local instance

## 📝 Environment Configuration

### Required `.env` File

Create `server/.env` with:

```env
# Local MongoDB - REQUIRED
MONGODB_URI=mongodb://127.0.0.1:27017/wellness_db

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Email (optional)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

## 🚀 Setup Steps

### 1. Install MongoDB Locally

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

**Windows:**
- Download from: https://www.mongodb.com/try/download/community
- Install with default settings
- MongoDB starts automatically as a Windows service

### 2. Verify MongoDB is Running

```bash
# Test connection
mongosh mongodb://127.0.0.1:27017

# Or check status
# macOS:
brew services list | grep mongodb

# Linux:
sudo systemctl status mongod
```

### 3. Configure Backend

```bash
cd server

# Copy example .env file
cp .env.example .env

# Edit .env and ensure:
# MONGODB_URI=mongodb://127.0.0.1:27017/wellness_db
```

### 4. Start the Server

```bash
cd server
npm start
```

You should see:
```
🔌 Connecting to LOCAL MongoDB...
   URI: mongodb://127.0.0.1:27017/wellness_db
   Database: wellness_db
✅ MongoDB connected to LOCAL instance
   Host: 127.0.0.1
   Port: 27017
   Database: wellness_db
   Ready for local development
```

## ✅ Verification

### Test Connection
```bash
# Health check
curl http://localhost:5000/health

# Should return server status
```

### Test Database
```bash
# Connect to MongoDB
mongosh mongodb://127.0.0.1:27017/wellness_db

# List collections (after server has run)
show collections
```

## 🛠️ Troubleshooting

### "MongoDB connection error"
1. Check MongoDB is running: `brew services list | grep mongodb`
2. Start MongoDB: `brew services start mongodb-community`
3. Check logs: `/usr/local/var/log/mongodb/mongo.log`

### "Port 27017 already in use"
```bash
# Find process using port
lsof -i :27017

# Kill if needed
kill -9 <PID>
```

### "Permission denied"
```bash
# macOS - Fix permissions
sudo chown -R $(whoami) /usr/local/var/mongodb
sudo chown -R $(whoami) /usr/local/var/log/mongodb
```

## 📊 Database Structure

Collections are created automatically when first used:
- `users` - User accounts
- `assessments` - Assessment results
- `assessmentanswers` - Assessment answers
- `questions` - Assessment questions
- `moods` - Mood options
- `moodentries` - Mood entries
- `challenges` - Wellness challenges
- `challengeparticipants` - Challenge participation
- `activities` - Activity logs
- `resources` - Mental health resources
- `sessions` - Wellness sessions
- `rewards` - Rewards catalog
- `userrewards` - User reward redemptions
- `remindersettings` - Reminder settings

## ✅ All Set!

Your backend is now configured for **local MongoDB only**. No cloud dependencies!
