import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctAnswer: { type: String, required: true },
  explanation: { type: String, required: true },
  difficulty: { type: String }
});

const quizSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  topic: { type: String, required: true },
  difficulty: { type: String, required: true },
  numberOfQuestions: { type: Number, required: true },
  questions: [questionSchema],
}, {
  timestamps: true,
});

const Quiz = mongoose.model('Quiz', quizSchema);
export default Quiz;
