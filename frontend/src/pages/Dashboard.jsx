import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { BookOpen, Trophy, TrendingUp, Clock } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error("Failed to load dashboard stats", error);
      }
    };
    fetchData();
  }, []);

  if (!stats) return null;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Your Dashboard</h1>
        <Link to="/setup">
          <Button variant="primary">Create New Quiz</Button>
        </Link>
      </div>

      {stats.totalQuizzes === 0 ? (
        <EmptyState 
          title="No quizzes taken yet" 
          message="Create your first quiz to start seeing your performance stats here!" 
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <Card className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-indigo-100 rounded-lg">
                  <BookOpen className="h-6 w-6 text-indigo-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-500">Total Quizzes</p>
                  <p className="text-2xl font-semibold text-slate-900">{stats.totalQuizzes}</p>
                </div>
              </div>
            </Card>
            
            <Card className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-500">Average Score</p>
                  <p className="text-2xl font-semibold text-slate-900">{stats.averageScore}%</p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center">
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <Trophy className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-500">Best Score</p>
                  <p className="text-2xl font-semibold text-slate-900">{stats.bestScore}%</p>
                </div>
              </div>
            </Card>
          </div>

          <h2 className="text-xl font-bold text-slate-900 mb-4">Recent Activity</h2>
          <Card>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Quiz</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Topic</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {stats.recentQuizzes.map((quiz, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{quiz.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 capitalize">{quiz.topic}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          quiz.percentage >= 70 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {quiz.percentage}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        {new Date(quiz.date).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {stats.recentQuizzes.length > 0 && (
              <div className="p-4 border-t border-slate-200 bg-slate-50 text-right">
                <Link to="/history" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                  View all history &rarr;
                </Link>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
