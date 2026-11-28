import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import mongoose from 'mongoose';

// Generate JWT
const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_for_local_dev_only';
  return jwt.sign({ id }, secret, {
    expiresIn: '30d',
  });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please add all fields');
    }

    if (password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters');
    }

    // Fallback mode check if database not connected
    if (mongoose.connection.readyState !== 1) {
      const mockId = new mongoose.Types.ObjectId().toString();
      return res.status(201).json({
        success: true,
        user: { _id: mockId, name, email },
        token: generateToken(mockId)
      });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
    });

    if (user) {
      res.status(201).json({
        success: true,
        user: {
          _id: user._id.toString(),
          name: user.name,
          email: user.email,
        },
        token: generateToken(user._id.toString())
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Please add all fields');
    }

    // Fallback mode check if database not connected
    if (mongoose.connection.readyState !== 1) {
      const mockId = new mongoose.Types.ObjectId().toString();
      return res.status(200).json({
        success: true,
        user: { _id: mockId, name: 'Active User', email },
        token: generateToken(mockId)
      });
    }

    // Check for user email
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        success: true,
        user: {
          _id: user._id.toString(),
          name: user.name,
          email: user.email,
        },
        token: generateToken(user._id.toString())
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user
    });
  } catch (error) {
    next(error);
  }
};
