// Main App Component - Sets up routing and global providers
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './contexts/ToastContext'; // Toast notifications provider
import { ThemeProvider } from './contexts/ThemeContext'; // Theme (light/dark) provider
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Register from './pages/Register';
import './App.css';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import EmployeeHistory from './pages/EmployeeHistory';
import EmployeeDetails from './pages/EmployeeDetails';
import Profile from './pages/Profile';
import AdminStatsPage from './pages/AdminStatsPage';

// App Component - Main entry point with routing configuration
function App() {
  return (
    <ThemeProvider> {/* Provides theme context to all components */}
      <ToastProvider> {/* Provides toast notification system */}
        <Router> {/* React Router for navigation */}
          <Routes>
            <Route path="/" element={<Login />} /> {/* Login page - default route */}
            <Route path="/dashboard" element={<Dashboard />} /> {/* Main employee dashboard */}
            <Route path="/admin-dashboard" element={<AdminDashboard />} /> {/* Admin dashboard */}
            <Route path="/register" element={<Register />} /> {/* User registration */}
            <Route path="/forgot-password" element={<ForgotPassword />} /> {/* Password reset request */}
            <Route path="/reset-password/:token" element={<ResetPassword />} /> {/* Password reset with token */}
            <Route path="/admin/employee-history" element={<EmployeeHistory />} /> {/* Employee list for admins */}
            <Route path="/admin/employee-history/:employeeId" element={<EmployeeDetails />} /> {/* Individual employee details */}
            <Route path="/profile" element={<Profile />} /> {/* User profile page */}
            <Route path="/admin/stats" element={<AdminStatsPage />} /> {/* Admin statistics page */}
          </Routes>
        </Router>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
