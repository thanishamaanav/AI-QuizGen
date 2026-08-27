import { useLocation, Navigate, Link } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';
import { CheckCircle2, XCircle, ArrowLeft, LayoutDashboard, RotateCcw } from 'lucide-react';

export default function ReviewAnswers() {
  const location = useLocation();
  const result = location.state?.result;

  if (!result || !Array.isArray(result.questions)) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
            {result.topic || 'Quiz'} Review
          </span>
          <h1 className="text-3xl font-bold text-slate-900 mt-2">Detailed Answer Review</h1>
          <p className="text-slate-500 mt-1">
            Score: <strong className="text-slate-800">{result.score || result.correctCount}</strong> / {result.totalQuestions} ({result.percentage}%)
          </p>
        </div>
        <Link to="/result" state={{ result }}>
          <Button variant="secondary" type="button" className="flex items-center gap-1.5 text-sm">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Score Summary
          </Button>
        </Link>
      </div>

      <div className="space-y-6">
        {result.questions.map((q, index) => {
          const isCorrect = q.isCorrect;
          const questionKey = q._id || q.id || `review_q_${index}`;

          return (
            <Card 
              key={questionKey} 
              className={`p-6 border-l-4 shadow-sm ${isCorrect ? 'border-l-emerald-500' : 'border-l-rose-500'}`}
            >
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-1 mr-4">
                  {isCorrect ? (
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center">
                      <XCircle className="w-5 h-5 text-rose-600" />
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Question {index + 1} of {result.totalQuestions}
                    </span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                      isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {isCorrect ? 'Correct (+1)' : 'Incorrect (0)'}
                    </span>
                  </div>

                  <h3 className="text-lg font-medium text-slate-900 mb-4 leading-snug">
                    {q.question}
                  </h3>
                  
                  <div className="space-y-2.5 mb-5">
                    {q.options?.map((option, optIdx) => {
                      const isUserAnswer = option === q.userAnswer;
                      const isCorrectAnswer = option === q.correctAnswer;
                      const optLetter = String.fromCharCode(65 + optIdx);
                      
                      let containerClass = "bg-slate-50 border-slate-200 text-slate-700";
                      let letterBadge = "border-slate-300 bg-white text-slate-600";

                      if (isCorrectAnswer) {
                        containerClass = "bg-emerald-50/80 border-emerald-300 text-emerald-950 font-medium ring-1 ring-emerald-400";
                        letterBadge = "border-emerald-500 bg-emerald-600 text-white font-bold";
                      } else if (isUserAnswer && !isCorrect) {
                        containerClass = "bg-rose-50/80 border-rose-300 text-rose-950 font-medium";
                        letterBadge = "border-rose-500 bg-rose-600 text-white font-bold";
                      }

                      return (
                        <div 
                          key={optIdx} 
                          className={`p-3.5 rounded-xl border flex items-center justify-between transition-colors ${containerClass}`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded-lg border flex items-center justify-center text-xs flex-shrink-0 ${letterBadge}`}>
                              {optLetter}
                            </div>
                            <span className="text-sm">{option}</span>
                          </div>

                          <div className="flex items-center gap-2 text-xs font-semibold">
                            {isCorrectAnswer && (
                              <span className="text-emerald-700 flex items-center gap-1 bg-emerald-100 px-2 py-0.5 rounded">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Correct Answer
                              </span>
                            )}
                            {isUserAnswer && !isCorrectAnswer && (
                              <span className="text-rose-700 flex items-center gap-1 bg-rose-100 px-2 py-0.5 rounded">
                                <XCircle className="w-3.5 h-3.5" /> Your Answer
                              </span>
                            )}
                            {isUserAnswer && isCorrectAnswer && (
                              <span className="text-emerald-700 flex items-center gap-1 bg-emerald-100 px-2 py-0.5 rounded">
                                Your Answer
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {!q.userAnswer && (
                    <div className="mb-4 inline-block px-3 py-1 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg text-xs font-medium">
                      ⚠️ No answer was submitted for this question.
                    </div>
                  )}

                  {/* Pedagogical Explanation Box */}
                  <div className="bg-indigo-50/60 rounded-xl p-4 text-sm border border-indigo-100">
                    <p className="font-semibold text-indigo-900 mb-1 flex items-center gap-1.5">
                      💡 Explanation & Key Concept:
                    </p>
                    <p className="text-indigo-950 leading-relaxed">{q.explanation}</p>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      
      <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
        <Link to="/setup">
          <Button variant="primary" type="button" className="px-8 py-3 w-full sm:w-auto">
            <RotateCcw className="w-4 h-4 mr-2" /> Start a New Quiz
          </Button>
        </Link>
        <Link to="/dashboard">
          <Button variant="secondary" type="button" className="px-8 py-3 w-full sm:w-auto">
            <LayoutDashboard className="w-4 h-4 mr-2" /> Return to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
