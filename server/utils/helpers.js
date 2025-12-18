const mongoose = require('mongoose');

/**
 * Convert a string ID to MongoDB ObjectId
 * @param {string} id - The ID to convert
 * @returns {mongoose.Types.ObjectId}
 */
const toObjectId = (id) => {
  try {
    if (id instanceof mongoose.Types.ObjectId) {
      return id;
    }
    return new mongoose.Types.ObjectId(id);
  } catch (err) {
    throw new Error(`Invalid ID format: ${id}`);
  }
};

/**
 * Handle MongoDB errors and return user-friendly messages
 * @param {Error} err - The error object
 * @returns {Object} - Formatted error response
 */
const handleMongoError = (err) => {
  console.error('MongoDB Error:', err);
  
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message).join(', ');
    return {
      status: 400,
      error: `Validation error: ${errors}`
    };
  }
  
  if (err.name === 'CastError') {
    return {
      status: 400,
      error: `Invalid data format: ${err.message}`
    };
  }
  
  if (err.code === 11000) {
    // Duplicate key error
    const field = Object.keys(err.keyPattern)[0];
    return {
      status: 400,
      error: `${field} already exists`
    };
  }
  
  return {
    status: 500,
    error: err.message || 'Internal server error'
  };
};

module.exports = {
  toObjectId,
  handleMongoError
};
