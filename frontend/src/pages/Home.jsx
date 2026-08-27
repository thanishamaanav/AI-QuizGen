import { Link } from 'react-router-dom';
import { Brain, Sparkles, Clock, Target } from 'lucide-react';
import Button from '../components/Button';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-indigo-100 rounded-full">
            <Brain className="w-16 h-16 text-indigo-600" />
          </div>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-6">
          Master any subject with <span className="text-indigo-600">AI-generated</span> quizzes
        </h1>
        <p className="text-xl text-slate-600 mb-10">
          Transform your learning experience. Just enter a topic, and our advanced AI will instantly generate a custom quiz to test your knowledge.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link to="/setup">
            <Button variant="primary" className="w-full sm:w-auto text-lg px-8 py-3">
              Create a Quiz Now
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="secondary" className="w-full sm:w-auto text-lg px-8 py-3">
              View Dashboard
            </Button>
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="w-full max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
            <Sparkles className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Smart Generation</h3>
          <p className="text-slate-600">AI analyzes your topic to create challenging, relevant questions instantly.</p>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
            <Clock className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Save Time</h3>
          <p className="text-slate-600">No more manual test creation. Get a full quiz in seconds, not hours.</p>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
            <Target className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Track Progress</h3>
          <p className="text-slate-600">Monitor your performance over time with detailed history and analytics.</p>
        </div>
      </div>
    </div>
  );
}
