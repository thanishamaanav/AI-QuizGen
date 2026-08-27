import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';
import { formatTime } from '../utils/quizUtils';
import { submitQuiz } from '../services/api';
import { Clock, AlertCircle, CheckCircle, ChevronLeft, ChevronRight, Send } from 'lucide-react';

export default function Quiz() {
  const location = useLocation();
  const navigate = useNavigate();
  const quiz = location.state?.quiz;

  const questions = Array.isArray(quiz?.questions) ? quiz.questions : [];
  const totalQuestions = questions.length;

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(totalQuestions > 0 ? totalQuestions * 60 : 0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const isSubmittingRef = useRef(false);

  // Helper to retrieve a stable, unique key for each question
  const getQuestionKey = useCallback((q, idx) => {
    return (q?._id || q?.id || idx).toString();
  }, []);

  // Main Submit function
  const handleSubmitQuiz = useCallback(async () => {
    if (isSubmittingRef.current) return;
    if (!quiz || totalQuestions === 0) {
      setErrorMessage('Quiz data is invalid or questions are missing.');
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      // Build structured answers payload matching backend expected format
      const formattedAnswers = questions.map((q, idx) => {
        const key = getQuestionKey(q, idx);
        return {
          questionId: (q._id || q.id || idx).toString(),
          answer: selectedAnswers[key] || null
        };
      });

      const submissionPayload = {
        quizId: quiz._id || quiz.id,
        answers: formattedAnswers,
        quizDetails: quiz
      };

      const responseData = await submitQuiz(submissionPayload);

      // Successfully submitted -> Navigate to result page
      navigate('/result', { state: { result: responseData }, replace: true });
    } catch (error) {
      console.error('Quiz submission failed:', error);
      setErrorMessage(error.message || 'Failed to submit quiz. Please try again.');
      setIsSubmitting(false);
      isSubmittingRef.current = false;
    }
  }, [quiz, questions, selectedAnswers, totalQuestions, getQuestionKey, navigate]);

  // Countdown Timer
  useEffect(() => {
    if (!quiz || totalQuestions === 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz, totalQuestions, handleSubmitQuiz]);

  if (!quiz || totalQuestions === 0) {
    return <Navigate to="/setup" replace />;
  }

  console.log("Current Question Index:", currentQuestionIndex);
  console.log("Total Questions:", questions.length);

  const currentQuestion = questions[currentQuestionIndex];
  const currentKey = getQuestionKey(currentQuestion, currentQuestionIndex);
  const currentSelectedAnswer = selectedAnswers[currentKey];

  const isFirstQuestion = currentQuestionIndex === 0;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;
  const isTimeLow = timeLeft < 60;

  // Answer selection handler
  const handleSelectOption = (option) => {
    if (isSubmitting) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [currentKey]: option
    }));
    if (errorMessage) setErrorMessage('');
  };

  // Next Button handler: Advances question index ONLY, does NOT submit
  const handleNext = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!isLastQuestion) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  // Previous Button handler: Moves back to previous question without modifying answers
  const handlePrevious = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const answeredCount = Object.values(selectedAnswers).filter(Boolean).length;

  return (
    <div className="max-w-3xl mx-auto pb-12">
      {/* Header & Status */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
            {quiz.topic || 'Assessment'} • {quiz.difficulty || 'Quiz'}
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">
            {quiz.title || (quiz.topic ? `${quiz.topic} Quiz` : 'Assessment Quiz')}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Question <span className="font-semibold text-slate-800">{currentQuestionIndex + 1}</span> of <span className="font-semibold text-slate-800">{totalQuestions}</span>
            <span className="ml-3 text-slate-400">({answeredCount} of {totalQuestions} answered)</span>
          </p>
        </div>

        <div className={`flex items-center px-4 py-2 rounded-xl font-mono text-base font-bold border transition-colors shadow-sm ${
          isTimeLow 
            ? 'bg-red-50 text-red-700 border-red-200 animate-pulse' 
            : 'bg-white text-slate-700 border-slate-200'
        }`}>
          <Clock className="w-4 h-4 mr-2 text-current" />
          {formatTime(timeLeft)}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 rounded-full h-2.5 mb-8 overflow-hidden">
        <div 
          className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
            <span>{errorMessage}</span>
          </div>
          <Button 
            type="button" 
            variant="secondary" 
            className="text-xs px-3 py-1 bg-white border-red-200 text-red-700 hover:bg-red-50"
            onClick={handleSubmitQuiz}
          >
            Retry Submission
          </Button>
        </div>
      )}

      {/* Question Card */}
      <Card className="mb-8 border border-slate-200 shadow-sm">
        <div className="p-6 md:p-8">
          <h2 className="text-xl sm:text-2xl font-medium text-slate-900 mb-8 leading-relaxed">
            {currentQuestion?.question}
          </h2>

          <div className="space-y-3.5">
            {currentQuestion?.options?.map((option, index) => {
              const isSelected = currentSelectedAnswer === option;
              const optionLetter = String.fromCharCode(65 + index);

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleSelectOption(option)}
                  disabled={isSubmitting}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between group ${
                    isSelected 
                      ? 'border-indigo-600 bg-indigo-50/70 shadow-sm ring-1 ring-indigo-600' 
                      : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`flex-shrink-0 w-7 h-7 rounded-lg border flex items-center justify-center font-medium text-sm transition-colors ${
                      isSelected 
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm' 
                        : 'border-slate-300 bg-white text-slate-600 group-hover:border-indigo-400 group-hover:text-indigo-600'
                    }`}>
                      {optionLetter}
                    </div>
                    <span className={`text-base leading-snug ${
                      isSelected ? 'font-semibold text-indigo-950' : 'text-slate-700'
                    }`}>
                      {option}
                    </span>
                  </div>

                  {isSelected && (
                    <CheckCircle className="w-5 h-5 text-indigo-600 flex-shrink-0 ml-3" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Navigation Controls */}
      <div className="flex justify-between items-center gap-4">
        {/* Previous Button */}
        <Button 
          type="button"
          variant="secondary" 
          onClick={handlePrevious} 
          disabled={isFirstQuestion || isSubmitting}
          className="px-5 py-2.5 flex items-center gap-1.5"
        >
          <ChevronLeft className="w-4 h-4" /> Previous
        </Button>
        
        {/* Submit Quiz button on last question OR Next Question button */}
        {isLastQuestion ? (
          <Button 
            type="button"
            variant="primary" 
            onClick={handleSubmitQuiz}
            isLoading={isSubmitting}
            disabled={isSubmitting}
            className="px-8 py-2.5 bg-green-600 hover:bg-green-700 text-white font-medium flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
          >
            <Send className="w-4 h-4" /> Submit Quiz
          </Button>
        ) : (
          <Button 
            type="button"
            variant="primary" 
            onClick={handleNext}
            disabled={!currentSelectedAnswer || isSubmitting}
            className="px-6 py-2.5 flex items-center gap-1.5"
          >
            Next Question <ChevronRight className="w-4 h-4" />
          </Button>
        )}
      </div>
      
      {/* Helper warning if answer is not selected on non-final question */}
      {!currentSelectedAnswer && !isLastQuestion && (
        <div className="mt-4 flex items-center justify-end text-xs text-amber-600 font-medium">
          <AlertCircle className="w-3.5 h-3.5 mr-1" />
          Select an option above to unlock Next Question
        </div>
      )}
    </div>
  );
}
