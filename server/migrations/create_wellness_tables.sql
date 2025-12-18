-- Wellness Features Database Schema
-- Run this SQL to create all necessary tables

-- Add points and badges to users table (if not already exists)
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS points INTEGER DEFAULT 0 CHECK (points >= 0),
ADD COLUMN IF NOT EXISTS total_points_earned INTEGER DEFAULT 0 CHECK (total_points_earned >= 0),
ADD COLUMN IF NOT EXISTS badges JSONB DEFAULT '[]'::jsonb;

-- Challenges table
CREATE TABLE IF NOT EXISTS challenges (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('steps', 'meditation', 'water', 'exercise', 'sleep', 'nutrition', 'other')),
    target_value INTEGER NOT NULL CHECK (target_value > 0),
    unit VARCHAR(50) DEFAULT 'count',
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    points_reward INTEGER DEFAULT 100 CHECK (points_reward >= 0),
    is_active BOOLEAN DEFAULT TRUE,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (end_date > start_date)
);

-- Challenge participants (many-to-many relationship)
CREATE TABLE IF NOT EXISTS challenge_participants (
    id SERIAL PRIMARY KEY,
    challenge_id INTEGER REFERENCES challenges(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    progress INTEGER DEFAULT 0 CHECK (progress >= 0),
    completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(challenge_id, user_id)
);

-- Activities table
CREATE TABLE IF NOT EXISTS activities (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    challenge_id INTEGER REFERENCES challenges(id) ON DELETE SET NULL,
    activity_type VARCHAR(50) NOT NULL CHECK (activity_type IN ('steps', 'meditation', 'water', 'exercise', 'sleep', 'nutrition', 'yoga', 'counseling', 'other')),
    value NUMERIC(10, 2) NOT NULL CHECK (value >= 0),
    unit VARCHAR(50) DEFAULT 'count',
    description TEXT,
    points_earned INTEGER DEFAULT 0 CHECK (points_earned >= 0),
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Resources table
CREATE TABLE IF NOT EXISTS resources (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('article', 'video', 'podcast', 'guide', 'tool')),
    category VARCHAR(50) NOT NULL CHECK (category IN ('mental-health', 'physical-health', 'nutrition', 'fitness', 'stress-management', 'work-life-balance', 'general')),
    content_url TEXT NOT NULL,
    thumbnail_url TEXT,
    duration INTEGER, -- in minutes for videos/podcasts
    author VARCHAR(255),
    tags TEXT[], -- array of tags
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    views_count INTEGER DEFAULT 0,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessions table
CREATE TABLE IF NOT EXISTS sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    session_type VARCHAR(50) NOT NULL CHECK (session_type IN ('yoga', 'counseling', 'meditation', 'fitness', 'nutrition', 'wellness-coaching')),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    instructor VARCHAR(255) NOT NULL,
    scheduled_date TIMESTAMP NOT NULL,
    duration INTEGER NOT NULL DEFAULT 60 CHECK (duration > 0), -- in minutes
    location VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no-show')),
    notes TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rewards table
CREATE TABLE IF NOT EXISTS rewards (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    points_required INTEGER NOT NULL CHECK (points_required >= 0),
    reward_type VARCHAR(50) NOT NULL CHECK (reward_type IN ('badge', 'discount', 'gift-card', 'time-off', 'recognition', 'prize', 'other')),
    value TEXT, -- e.g., "$50 gift card", "1 day off"
    image_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    stock_quantity INTEGER DEFAULT -1, -- -1 means unlimited
    redeemed_count INTEGER DEFAULT 0,
    expiry_date TIMESTAMP,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User rewards (redemptions)
CREATE TABLE IF NOT EXISTS user_rewards (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    reward_id INTEGER REFERENCES rewards(id) ON DELETE CASCADE,
    points_spent INTEGER NOT NULL CHECK (points_spent >= 0),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'redeemed', 'expired', 'cancelled')),
    redeemed_at TIMESTAMP,
    expiry_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_challenges_active ON challenges(is_active, end_date);
CREATE INDEX IF NOT EXISTS idx_challenge_participants_user ON challenge_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_challenge_participants_challenge ON challenge_participants(challenge_id);
CREATE INDEX IF NOT EXISTS idx_activities_user_date ON activities(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_activities_challenge ON activities(challenge_id, user_id);
CREATE INDEX IF NOT EXISTS idx_resources_active ON resources(is_active, category, type);
CREATE INDEX IF NOT EXISTS idx_sessions_user_date ON sessions(user_id, scheduled_date);
CREATE INDEX IF NOT EXISTS idx_sessions_status_date ON sessions(status, scheduled_date);
CREATE INDEX IF NOT EXISTS idx_rewards_active ON rewards(is_active, points_required);
CREATE INDEX IF NOT EXISTS idx_user_rewards_user_status ON user_rewards(user_id, status);
