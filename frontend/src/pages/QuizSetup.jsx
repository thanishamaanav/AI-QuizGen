import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Button from '../components/Button';
import LoadingState from '../components/LoadingState';
import { generateQuiz } from '../services/api';
import { Sparkles, AlertCircle } from 'lucide-react';

export default function QuizSetup() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({
    topic: '',
    difficulty: 'Medium',
    numQuestions: 5,
    title: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'numQuestions' ? parseInt(value, 10) : value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.topic.trim()) {
      setError('Topic is required');
      return;
    }

    if (!user) {
      navigate('/login');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const quiz = await generateQuiz(formData);
      // Pass the generated quiz to the quiz page via React Router state
      navigate('/quiz', { state: { quiz } });
    } catch (err) {
      console.error('Quiz generation error:', err);
      setError(err.message || 'Failed to generate quiz. Please check your connection and try again.');
      setIsGenerating(false);
    }
  };

  if (isGenerating) {
    return <LoadingState message={`Generating your ${formData.difficulty} quiz on "${formData.topic}"...`} />;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Create a New Quiz</h1>
        <p className="text-slate-500 mt-2">Configure your assessment.</p>
      </div>

      <Card className="p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm border border-red-200 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}
          
          <div>
            <label htmlFor="topic" className="block text-sm font-medium text-slate-700 mb-1">
              Subject / Topic <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="topic"
              name="topic"
              value={formData.topic}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g., World War II, React Basics, Quantum Physics"
              required
            />
          </div>

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">
              Quiz Title (Optional)
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="input-field"
              placeholder="Custom title for your quiz"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="difficulty" className="block text-sm font-medium text-slate-700 mb-1">
                Difficulty
              </label>
              <select
                id="difficulty"
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
                className="input-field cursor-pointer"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div>
              <label htmlFor="numQuestions" className="block text-sm font-medium text-slate-700 mb-1">
                Number of Questions
              </label>
              <select
                id="numQuestions"
                name="numQuestions"
                value={formData.numQuestions}
                onChange={handleChange}
                className="input-field cursor-pointer"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={20}>20</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex gap-4">
            <Button type="submit" variant="primary" className="flex-1 text-lg py-3">
              <Sparkles className="w-5 h-5 mr-2" /> Generate Quiz
            </Button>
            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => setFormData({ topic: '', difficulty: 'Medium', numQuestions: 5, title: '' })}
            >
              Reset
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
