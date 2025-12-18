// Authentication Middleware - Verifies JWT tokens and protects routes
const jwt = require('jsonwebtoken'); // JWT library for token verification
require('dotenv').config(); // Load environment variables

/**
 * Authentication middleware
 * Verifies JWT token from Authorization header and attaches user info to req.user
 * Ensures req.user.id is always available after successful authentication
 * Used to protect API routes that require user authentication
 */
function auth(req, res, next) {
  try {
    const authHeader = req.header('Authorization');

    // Check if Authorization header is missing or malformed
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('❌ Auth middleware: No token provided');
      return res.status(401).json({ 
        success: false,
        msg: 'No token, access denied' 
      });
    }

    const token = authHeader.split(' ')[1]; // extract the actual token

    if (!token) {
      console.error('❌ Auth middleware: Token extraction failed');
      return res.status(401).json({ 
        success: false,
        msg: 'Token format invalid' 
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Ensure decoded token has required fields
    if (!decoded || !decoded.id) {
      console.error('❌ Auth middleware: Token missing user ID');
      return res.status(401).json({ 
        success: false,
        msg: 'Token is invalid - missing user information' 
      });
    }

    // Attach user data to request
    // Ensure req.user.id is always available (JWT contains 'id' field)
    req.user = {
      id: decoded.id,
      role: decoded.role || 'employee',
      ...decoded // Include any other fields from token
    };

    console.log('✅ Auth middleware: User authenticated', {
      userId: req.user.id,
      role: req.user.role
    });

    next();
  } catch (err) {
    console.error('❌ Auth middleware error:', err.message);
    
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false,
        msg: 'Token is not valid' 
      });
    } else if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        msg: 'Token has expired' 
      });
    } else {
      return res.status(401).json({ 
        success: false,
        msg: 'Authentication failed' 
      });
    }
  }
}

module.exports = auth;
