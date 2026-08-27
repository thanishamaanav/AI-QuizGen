import { useLocation, Navigate, Link } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';
import { getPerformanceMessage } from '../utils/quizUtils';
import { CheckCircle2, XCircle, Eye, ArrowRight, LayoutDashboard, Award } from 'lucide-react';

export default function QuizResult() {
  const location = useLocation();
  const result = location.state?.result;

  if (!result) {
    return <Navigate to="/dashboard" replace />;
  }

  const { percentage = 0, correctCount = 0, incorrectCount = 0, totalQuestions = 0, score = 0 } = result;
  
  // Dynamic color theme based on score percentage
  let scoreColor = "text-indigo-600";
  let scoreBg = "bg-indigo-50 border-indigo-200";
  let statusBadge = "bg-indigo-100 text-indigo-800";
  let statusText = "Assessment Complete";

  if (percentage >= 80) {
    scoreColor = "text-emerald-600";
    scoreBg = "bg-emerald-50 border-emerald-200";
    statusBadge = "bg-emerald-100 text-emerald-800";
    statusText = "Passed with Mastery 🎉";
  } else if (percentage >= 60) {
    scoreColor = "text-blue-600";
    scoreBg = "bg-blue-50 border-blue-200";
    statusBadge = "bg-blue-100 text-blue-800";
    statusText = "Passed 👍";
  } else {
    scoreColor = "text-rose-600";
    scoreBg = "bg-rose-50 border-rose-200";
    statusBadge = "bg-rose-100 text-rose-800";
    statusText = "Needs Practice 💪";
  }

  return (
    <div className="max-w-2xl mx-auto pb-12">
      <div className="text-center mb-8">
        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2 ${statusBadge}`}>
          {statusText}
        </span>
        <h1 className="text-3xl font-bold text-slate-900">Quiz Completed!</h1>
        <p className="text-slate-500 mt-2">{getPerformanceMessage(percentage)}</p>
      </div>

      <Card className="overflow-hidden mb-8 border border-slate-200 shadow-md">
        {/* Score Header */}
        <div className={`p-8 text-center border-b ${scoreBg}`}>
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-full mb-3 shadow-sm border border-slate-100">
            <span className={`text-4xl font-black ${scoreColor}`}>
              {percentage}%
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-800">
            {result.title || (result.topic ? `${result.topic} Quiz` : 'Assessment Result')}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Score: <span className="font-semibold text-slate-700">{score}</span> out of <span className="font-semibold text-slate-700">{totalQuestions}</span>
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 divide-x divide-slate-100">
          <div className="p-6 text-center hover:bg-slate-50 transition-colors">
            <div className="flex items-center justify-center mb-1">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-2" />
              <span className="text-slate-600 font-medium text-sm">Correct Answers</span>
            </div>
            <p className="text-3xl font-bold text-slate-900">{correctCount}</p>
          </div>
          
          <div className="p-6 text-center hover:bg-slate-50 transition-colors">
            <div className="flex items-center justify-center mb-1">
              <XCircle className="w-5 h-5 text-rose-500 mr-2" />
              <span className="text-slate-600 font-medium text-sm">Incorrect Answers</span>
            </div>
            <p className="text-3xl font-bold text-slate-900">{incorrectCount}</p>
          </div>
        </div>
        
        <div className="bg-slate-50/80 p-3 text-center border-t border-slate-100 text-xs text-slate-500 flex justify-around">
          <span>Difficulty: <strong className="text-slate-700 capitalize">{result.difficulty || 'Medium'}</strong></span>
          <span>Total Questions: <strong className="text-slate-700">{totalQuestions}</strong></span>
        </div>
      </Card>

      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        <Link to="/review" state={{ result }} className="flex-1">
          <Button variant="secondary" type="button" className="w-full py-3 flex items-center justify-center">
            <Eye className="w-4 h-4 mr-2" /> Review Detailed Answers
          </Button>
        </Link>
        <Link to="/setup" className="flex-1">
          <Button variant="primary" type="button" className="w-full py-3 flex items-center justify-center">
            Take Another Quiz <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </div>

      <div className="text-center mt-6">
        <Link to="/dashboard" className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-700">
          <LayoutDashboard className="w-4 h-4 mr-1.5" /> Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
