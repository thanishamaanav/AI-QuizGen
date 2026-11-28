import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import mongoose from 'mongoose';

export const protect = async (req, res, next) => {
  let token;

  const authHeader = req.headers.authorization;
  const hasBearer = authHeader && authHeader.startsWith('Bearer');

  if (hasBearer) {
    token = authHeader.split(' ')[1]?.trim();
  }

  console.log(`[AuthMiddleware] Auth Header: ${authHeader}`);
  console.log(`[AuthMiddleware] Extracted Token: ${token}`);

  // Check if token exists and is not a string literal "undefined"/"null"
  if (!token || token === 'undefined' || token === 'null' || token === '') {
    console.log(`[AuthMiddleware] No token provided or token is invalid string.`);
    return res.status(401).json({
      success: false,
      message: 'No authentication token provided. Please log in.'
    });
  }

  try {
    const jwtSecret = process.env.JWT_SECRET || 'super_secret_jwt_key_for_local_dev_only';
    console.log(`[AuthMiddleware] Verifying with secret: ${jwtSecret.substring(0, 5)}...`);
    
    const decoded = jwt.verify(token, jwtSecret);
    console.log(`[AuthMiddleware] Decoded payload: ${JSON.stringify(decoded)}`);

    if (!decoded || !decoded.id) {
      console.log(`[AuthMiddleware] Invalid payload, missing id.`);
      return res.status(401).json({
        success: false,
        message: 'Invalid token payload.'
      });
    }

    // Check if database is connected and decoded.id is a valid ObjectId
    const isDbConnected = mongoose.connection.readyState === 1;
    const isValidObjectId = mongoose.Types.ObjectId.isValid(decoded.id);

    if (isDbConnected && isValidObjectId) {
      console.log('DB connection state:', mongoose.connection.readyState);
      const user = await User.findById(decoded.id).select('-password');
      if (user) {
        req.user = user;
        return next();
      }
    }

    // Fallback or user created during offline mode
    req.user = {
      _id: isValidObjectId ? new mongoose.Types.ObjectId(decoded.id) : new mongoose.Types.ObjectId(),
      name: decoded.name || 'Active User',
      email: decoded.email || 'user@example.com'
    };

    return next();
  } catch (error) {
    console.log(`[AuthMiddleware] Error verifying token: ${error.name} - ${error.message}`);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please log in again.'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token. Please log in again.'
      });
    }

    return res.status(401).json({
      success: false,
      message: `Authentication failed: ${error.message}`
    });
  }
};
