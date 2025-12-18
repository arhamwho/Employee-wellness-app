import axios from 'axios';

// Fallback to localhost:5001 if env variable is not set
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001';

// Log for debugging (remove in production)
if (!process.env.REACT_APP_API_URL) {
  console.warn('⚠️ REACT_APP_API_URL not set, using default: http://localhost:5001');
}

const API = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 10000, // 10 second timeout for faster error feedback
});

// Attach token automatically (if stored)
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    // Check if token already has Bearer prefix
    req.headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
  }
  return req;
});

// Better error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      error.message = 'Request timeout. Please try again.';
    }
    
    // Handle connection refused errors
    if (error.code === 'ERR_NETWORK' || error.message.includes('ERR_CONNECTION_REFUSED')) {
      console.error('❌ Connection refused - Server may be down');
      error.message = 'Unable to connect to server. Please make sure the backend server is running on port 5001.';
    }
    
    // Handle 401 errors - token might be invalid or expired
    if (error.response?.status === 401) {
      console.warn('⚠️ Unauthorized - Token may be invalid');
      // Don't clear token automatically - let the component handle it
    }
    
    return Promise.reject(error);
  }
);

export default API;
