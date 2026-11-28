import express from 'express';
import { generateQuiz, getQuiz, submitQuiz } from '../controllers/quizController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/generate', protect, generateQuiz);
router.get('/:id', protect, getQuiz);
router.post('/:quizId/submit', protect, submitQuiz);

export default router;
