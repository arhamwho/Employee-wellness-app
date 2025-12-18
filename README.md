# 🌟 Employee Wellness Platform

A comprehensive employee wellness management system designed to promote mental health, physical fitness, and overall well-being in the workplace. This platform enables employees to track their wellness journey, participate in challenges, earn rewards, and access valuable resources.

## ✨ Features

### 🧠 Mental Health Tracking
- **GAD-7 & PHQ-9 Assessments**: Standardized mental health questionnaires
- **Mood Tracking**: Daily mood logging with emoji-based interface
- **Progress Charts**: Visual representation of mental wellness over time
- **PDF Reports**: Downloadable assessment reports

### 🏃 Activity Logging
- **Multiple Activity Types**: Steps, meditation, water intake, exercise, sleep, nutrition, yoga
- **Points System**: Earn points for completing activities
- **Activity History**: Track your wellness journey over time
- **Automatic Challenge Updates**: Activities automatically update challenge progress

### 🎯 Wellness Challenges
- **Join Challenges**: Participate in company-wide wellness challenges
- **Track Progress**: Monitor your progress toward challenge goals
- **Rewards**: Earn bonus points for completing challenges
- **Leaderboards**: Compete with colleagues

### 🎁 Rewards System
- **Points Redemption**: Redeem earned points for rewards
- **Reward Catalog**: Browse available rewards (discounts, vouchers, products)
- **Stock Management**: Real-time availability tracking
- **Redemption History**: View your redeemed rewards

### 📚 Wellness Resources
- **Resource Library**: Access articles, videos, podcasts, guides, and tools
- **Categorized Content**: Filter by category (mental health, physical health, nutrition, etc.)
- **Featured Resources**: Discover highlighted wellness content
- **View Tracking**: Track popular resources

### 📅 Wellness Sessions
- **Book Sessions**: Schedule counseling, yoga, or meditation sessions
- **Session Management**: View, reschedule, or cancel sessions
- **Session History**: Track past and upcoming sessions

### 🏆 Leaderboard
- **Rankings**: See where you stand among colleagues
- **Time Periods**: View all-time, weekly, or monthly leaderboards
- **Points Tracking**: Monitor total points earned vs. current balance

### 👨‍💼 Admin Dashboard
- **Employee Management**: View and manage employee profiles
- **Analytics**: Track wellness metrics across the organization
- **Resource Management**: Add, edit, and manage wellness resources
- **Reminder Settings**: Configure mood and wellness reminders
- **Assessment Management**: Manage assessment questions

## 🛠️ Tech Stack

### Frontend
- **React 19.1.0** - UI library
- **React Router DOM 7.6.0** - Routing
- **Axios 1.9.0** - HTTP client
- **Chart.js 4.5.0** - Data visualization
- **React ChartJS 2** - Chart.js React wrapper
- **CSS3** - Styling

### Backend
- **Node.js** - Runtime environment
- **Express.js 5.1.0** - Web framework
- **MongoDB** - Database
- **Mongoose 9.0.1** - MongoDB ODM
- **JWT (jsonwebtoken 9.0.2)** - Authentication
- **Bcryptjs 3.0.2** - Password hashing
- **Nodemailer 7.0.3** - Email service
- **PDFKit 0.17.1** - PDF generation
- **Moment.js 2.30.1** - Date manipulation

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher)
- **npm** (v6 or higher)
- **MongoDB** (v4.4 or higher) - Running locally on `127.0.0.1:27017`

## 🚀 Installation

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/employee-wellness-app.git
cd employee-wellness-app
```

### 2. Install dependencies
```bash
# Install root dependencies
npm install

# Install all dependencies (root, server, and client)
npm run install-all
```

Or install manually:
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Environment Setup

#### Backend Environment Variables
Create a `.env` file in the `server/` directory:
```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/wellness_db
JWT_SECRET=your_super_secret_jwt_key_here
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
NODE_ENV=development
```

#### Frontend Environment Variables
Create a `.env` file in the `client/` directory:
```env
REACT_APP_API_URL=http://localhost:5001
```

### 4. Start MongoDB
Make sure MongoDB is running locally:

**macOS:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

**Windows:**
```bash
net start MongoDB
```

Or manually:
```bash
mongod --dbpath /path/to/data
```

### 5. Seed Database (Optional)
Seed the database with initial data:
```bash
cd server
node seed.js
```

## 🎮 Usage

### Development Mode

#### Option 1: Run both servers concurrently
```bash
npm run dev
```

#### Option 2: Run servers separately

**Terminal 1 - Start Backend:**
```bash
npm run server
# or
cd server && npm start
```

**Terminal 2 - Start Frontend:**
```bash
npm run client
# or
cd client && npm start
```

### Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5001
- **API Health Check**: http://localhost:5001/api/health

### Default Credentials
After seeding, you can use:
- **Admin**: Check seed.js for admin credentials
- **Employee**: Register a new account or use seeded employee credentials

## 📁 Project Structure

```
employee-wellness-app/
├── client/                 # React frontend
│   ├── public/            # Static assets
│   └── src/
│       ├── components/    # React components
│       ├── pages/         # Page components
│       ├── contexts/      # React Context providers
│       ├── services/      # API service layer
│       └── styles/        # CSS files
│
├── server/                 # Express backend
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API route handlers
│   ├── middleware/       # Express middleware
│   ├── utils/            # Utility functions
│   ├── db.js             # Database connection
│   └── server.js         # Server entry point
│
└── README.md             # This file
```

## 🔌 API Documentation

### Base URL
```
http://localhost:5001/api
```

### Authentication
Most endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Main Endpoints

#### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - User login
- `GET /me` - Get current user profile
- `POST /forgot-password` - Request password reset
- `POST /reset-password/:token` - Reset password

#### Assessments (`/api/assessment`)
- `POST /` - Submit assessment (GAD-7/PHQ-9)
- `GET /` - Get assessment history
- `GET /:id/report` - Download PDF report

#### Activities (`/api/activities`)
- `POST /` - Log activity
- `GET /` - Get activity history

#### Challenges (`/api/challenges`)
- `GET /` - Get all challenges
- `GET /my` - Get user's challenges
- `POST /:id/join` - Join challenge

#### Rewards (`/api/rewards`)
- `GET /` - Get available rewards
- `POST /:id/redeem` - Redeem reward
- `GET /my` - Get redeemed rewards

#### Resources (`/api/resources`)
- `GET /` - Get all resources
- `GET /:id` - Get resource details

#### Mood (`/api/mood`)
- `POST /` - Record mood
- `GET /` - Get mood history

#### Sessions (`/api/sessions`)
- `GET /` - Get user sessions
- `POST /` - Book session
- `PUT /:id` - Update session
- `DELETE /:id` - Cancel session

#### Leaderboard (`/api/leaderboard`)
- `GET /points` - Get points leaderboard

#### Admin (`/api/admin`)
- `GET /employees` - Get employee list
- `GET /employee-details/:id` - Get employee details
- `GET /reminder-settings` - Get reminder settings
- `POST /reminder-settings` - Update reminder settings

For detailed API documentation, see the code comments in each route file.

## 🎨 Features in Detail

### Points System
- **Earning Points**: Complete activities, assessments, and challenges
- **Spending Points**: Redeem points for rewards
- **Tracking**: Two point fields:
  - `points`: Current spendable balance
  - `total_points_earned`: Lifetime total (for leaderboard)

### Reminder System
- **Mood Reminders**: Morning and evening mood check-ins
- **Water Reminders**: Periodic hydration reminders
- **Posture Reminders**: Posture check reminders
- Configurable via admin dashboard

### Assessment Scoring
- **GAD-7**: Anxiety assessment (0-21 scale)
- **PHQ-9**: Depression assessment (0-27 scale)
- Automatic severity calculation
- Historical tracking and trends

## 🧪 Testing

### Test API Routes
```bash
# Test activities endpoint
curl http://localhost:5001/api/activities/test

# Test leaderboard endpoint
curl http://localhost:5001/api/leaderboard/test

# Health check
curl http://localhost:5001/health
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod --version`
- Check connection string in `.env`: `mongodb://127.0.0.1:27017/wellness_db`
- Verify MongoDB is accessible: `mongosh`

### Port Already in Use
- Backend (5001): Change `PORT` in `server/.env`
- Frontend (3000): Change port in `client/package.json` or use `PORT=3001 npm start`

### CORS Issues
- Ensure `REACT_APP_API_URL` matches backend URL
- Check CORS configuration in `server/server.js`

### Authentication Issues
- Verify `JWT_SECRET` is set in `server/.env`
- Clear `localStorage` and login again
- Check token expiration (30 days default)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Code Style
- Follow existing code style and comments
- Add comments for complex logic
- Ensure all tests pass
- Update documentation as needed

## 📝 License

This project is licensed under the ISC License.

## 👥 Authors

- Your Name - Initial work

## 🙏 Acknowledgments

- Standardized assessment tools (GAD-7, PHQ-9)
- React and Express communities
- MongoDB documentation

## 📞 Support

For support, email support@wellnessapp.com or create an issue in the repository.

---

**Made with ❤️ for employee wellness**

