import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';
import { generateQuestions } from '../services/aiService.js';
import mongoose from 'mongoose';

// @desc    Generate a new quiz
// @route   POST /api/quizzes/generate
// @access  Private
export const generateQuiz = async (req, res, next) => {
  try {
    const { topic, difficulty, numberOfQuestions } = req.body;

    if (!topic || !difficulty || !numberOfQuestions) {
      res.status(400);
      throw new Error('Please provide topic, difficulty, and number of questions');
    }

    // Fetch previously asked questions for this topic from MongoDB so they never repeat
    let previousQuestions = [];
    if (mongoose.connection.readyState === 1 && req.user?._id) {
      const pastQuizzes = await Quiz.find({
        userId: req.user._id,
        topic: { $regex: new RegExp(`^${topic.trim()}$`, 'i') },
      })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('questions.question');

      previousQuestions = pastQuizzes
        .flatMap((q) => (q.questions || []).map((item) => item.question))
        .filter(Boolean);
    }

    const questions = await generateQuestions(
      topic,
      difficulty,
      numberOfQuestions,
      previousQuestions
    );

    const quizData = {
      userId: req.user._id,
      topic,
      difficulty,
      numberOfQuestions,
      questions,
    };

    if (mongoose.connection.readyState === 1) {
      const quiz = await Quiz.create(quizData);
      res.status(201).json({ success: true, data: quiz });
    } else {
      res.status(201).json({ success: true, data: { _id: `mock_quiz_${Date.now()}`, ...quizData } });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get quiz by ID
// @route   GET /api/quizzes/:id
// @access  Private
export const getQuiz = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, data: { _id: req.params.id, title: 'Mock Quiz' } });
    }

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      res.status(404);
      throw new Error('Quiz not found');
    }

    res.status(200).json({ success: true, data: quiz });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit quiz answers
// @route   POST /api/quizzes/:quizId/submit
// @access  Private
export const submitQuiz = async (req, res, next) => {
  try {
    const { answers, quizDetails } = req.body;

    if (!answers || !Array.isArray(answers)) {
      res.status(400);
      throw new Error('Invalid submission format: answers array is required');
    }

    let quiz;
    const isMock = !req.params.quizId || req.params.quizId.startsWith('mock') || !mongoose.Types.ObjectId.isValid(req.params.quizId);

    if (mongoose.connection.readyState === 1 && !isMock) {
      quiz = await Quiz.findById(req.params.quizId);
      if (!quiz && quizDetails) {
        quiz = quizDetails;
      } else if (!quiz) {
        res.status(404);
        throw new Error('Quiz not found');
      }
    } else {
      quiz = quizDetails || { questions: [] };
    }

    let correctCount = 0;
    const rawQuestions = Array.isArray(quiz.questions) ? quiz.questions : [];
    const totalQuestions = rawQuestions.length;

    const answeredDetails = rawQuestions.map((q, idx) => {
      const qObj = q.toObject ? q.toObject() : q;
      const qIdStr = (qObj._id || qObj.id || idx).toString();
      
      const userAnsObj = answers.find(a => (a.questionId?.toString() === qIdStr));
      const userAnswer = userAnsObj ? userAnsObj.answer : null;
      const isCorrect = userAnswer === qObj.correctAnswer;

      if (isCorrect) {
        correctCount++;
      }

      return {
        _id: qObj._id || qObj.id || `q_${idx}`,
        id: qObj._id || qObj.id || `q_${idx}`,
        question: qObj.question,
        options: qObj.options || [],
        correctAnswer: qObj.correctAnswer,
        explanation: qObj.explanation,
        difficulty: qObj.difficulty || quiz.difficulty,
        userAnswer,
        isCorrect
      };
    });

    const wrongCount = totalQuestions - correctCount;
    const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    const attemptData = {
      userId: req.user._id,
      quizId: isMock ? new mongoose.Types.ObjectId() : req.params.quizId,
      answers,
      score: correctCount,
      percentage,
      correctCount,
      wrongCount,
      totalQuestions,
    };

    let attemptId = `attempt_${Date.now()}`;
    if (mongoose.connection.readyState === 1 && !isMock) {
      try {
        const attempt = await QuizAttempt.create(attemptData);
        attemptId = attempt._id;
      } catch (dbErr) {
        console.warn('Could not save QuizAttempt to DB:', dbErr.message);
      }
    }

    const fullResult = {
      _id: attemptId,
      attemptId,
      quizId: quiz._id || quiz.id || req.params.quizId,
      title: quiz.title || (quiz.topic ? `${quiz.topic} Quiz` : 'Assessment Quiz'),
      topic: quiz.topic || 'General',
      difficulty: quiz.difficulty || 'Medium',
      totalQuestions,
      correctCount,
      incorrectCount: wrongCount,
      score: correctCount,
      percentage,
      questions: answeredDetails
    };

    res.status(201).json({ success: true, data: fullResult });
  } catch (error) {
    next(error);
  }
};
