import QuizAttempt from '../models/QuizAttempt.js';
import mongoose from 'mongoose';

// @desc    Get user's quiz history
// @route   GET /api/history
// @access  Private
export const getHistory = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
        return res.status(200).json({ success: true, data: [] }); // Empty fallback
    }

    const history = await QuizAttempt.find({ userId: req.user._id })
      .populate('quizId', 'topic difficulty')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
};

// @desc    Get specific quiz attempt details
// @route   GET /api/history/:id
// @access  Private
export const getHistoryById = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
        return res.status(404).json({ success: false, message: 'Not found in fallback mode' }); 
    }

    const attempt = await QuizAttempt.findById(req.params.id).populate('quizId');

    if (!attempt || attempt.userId.toString() !== req.user._id.toString()) {
      res.status(404);
      throw new Error('Attempt not found');
    }

    res.status(200).json({ success: true, data: attempt });
  } catch (error) {
    next(error);
  }
};
