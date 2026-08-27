import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getQuizHistory } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { Clock, BarChart2 } from 'lucide-react';

export default function History() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getQuizHistory();
        // Sort by date, newest first
        setHistory(data.sort((a, b) => new Date(b.date) - new Date(a.date)));
      } catch (error) {
        console.error("Failed to fetch history:", error);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Quiz History</h1>
          <p className="text-slate-500 mt-2">Review your past performance.</p>
        </div>
        <Link to="/setup">
          <Button variant="primary">New Quiz</Button>
        </Link>
      </div>

      {history.length === 0 ? (
        <EmptyState 
          title="No history yet" 
          message="You haven't taken any quizzes. Generate one to see it here!" 
        />
      ) : (
        <div className="grid gap-4">
          {history.map((quiz, index) => (
            <Card key={index} className="p-0 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900">{quiz.title}</h3>
                  <div className="flex flex-wrap gap-3 mt-2 text-sm text-slate-500">
                    <span className="flex items-center">
                      <span className="w-2 h-2 rounded-full bg-indigo-500 mr-2"></span>
                      {quiz.topic}
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 rounded-full bg-purple-500 mr-2"></span>
                      {quiz.difficulty}
                    </span>
                    <span className="flex items-center">
                      <Clock className="w-4 h-4 mr-1 text-slate-400" />
                      {new Date(quiz.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between sm:justify-end gap-6 sm:w-48">
                  <div className="text-center">
                    <p className="text-xs text-slate-400 uppercase font-semibold">Score</p>
                    <p className={`text-xl font-bold ${
                      quiz.percentage >= 80 ? 'text-green-600' :
                      quiz.percentage >= 50 ? 'text-indigo-600' : 'text-red-600'
                    }`}>
                      {quiz.percentage}%
                    </p>
                  </div>
                  
                  <Link to="/review" state={{ result: quiz }}>
                    <Button variant="secondary" className="px-3 py-2">
                       <BarChart2 className="w-4 h-4 sm:mr-2" />
                       <span className="hidden sm:inline">Review</span>
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
