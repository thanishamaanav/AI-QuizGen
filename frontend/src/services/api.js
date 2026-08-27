// API Service for AI Quiz Generator connected to real backend

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  console.error("VITE_API_BASE_URL is not defined in environment variables!");
}

const getAuthHeaders = () => {
  let token = localStorage.getItem('token');
  
  // Clean up any extraneous quotes or invalid string values
  if (token) {
    token = token.replace(/^"(.*)"$/, '$1').trim();
  }

  const isValidToken = Boolean(token && token !== 'undefined' && token !== 'null' && token !== '');

  // Safe developer logging (Never exposes secret/token values)
  if (import.meta.env.DEV) {
    console.log(`📡 [API Service] Preparing headers. Auth token attached: ${isValidToken}`);
  }

  return {
    'Content-Type': 'application/json',
    ...(isValidToken ? { Authorization: `Bearer ${token}` } : {})
  };
};

const fetchWrapper = async (url, options) => {
  if (import.meta.env.DEV) {
    console.log("API request URL:", url);
  }
  
  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    throw new Error("Unable to connect to the server. Please make sure the backend is running.");
  }

  let data;
  try {
    data = await response.json();
  } catch (err) {
    throw new Error(`Server returned status ${response.status}`);
  }

  if (!response.ok) {
    // If 401 Unauthorized, clear stale credentials so user can log in again
    if (response.status === 401) {
      console.warn('⚠️ [API Service] 401 Unauthorized encountered. Clearing stale session state.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      throw new Error("Please login again.");
    }
    if (response.status === 403) {
      throw new Error("You do not have permission.");
    }
    if (response.status >= 500) {
      throw new Error("Server error. Please try again.");
    }
    throw new Error(data.message || 'Request failed. Please try again.');
  }

  return data;
};

// Auth API
export const registerUser = async (userData) => {
  return fetchWrapper(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
};

export const loginUser = async (userData) => {
  return fetchWrapper(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
};

// Quiz Generation API
export const generateQuiz = async (config) => {
  const token = localStorage.getItem('token');
  if (!token || token === 'undefined' || token === 'null') {
    throw new Error('Authentication required. Please log in before generating a quiz.');
  }

  const result = await fetchWrapper(`${API_BASE_URL}/quizzes/generate`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      topic: config.topic,
      difficulty: config.difficulty,
      numberOfQuestions: config.numQuestions || config.numberOfQuestions || 5,
      title: config.title
    })
  });
  return result.data;
};

// Quiz Submission API
export const submitQuiz = async (submissionData) => {
  const quizId = submissionData.quizId || submissionData.quizDetails?._id || submissionData.quizDetails?.id;
  
  let answers = submissionData.answers;
  if (!answers && submissionData.questions) {
    answers = submissionData.questions.map(q => ({
      questionId: (q._id || q.id).toString(),
      answer: q.userAnswer || null
    }));
  }

  const result = await fetchWrapper(`${API_BASE_URL}/quizzes/${quizId}/submit`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      answers,
      quizDetails: submissionData.quizDetails || submissionData
    })
  });
  return result.data;
};

// Backward-compatible alias
export const saveQuizResult = submitQuiz;

// History API
export const getQuizHistory = async () => {
  try {
    const result = await fetchWrapper(`${API_BASE_URL}/history`, {
      headers: getAuthHeaders()
    });
    return (result.data || []).map(attempt => ({
       ...attempt,
       title: attempt.quizId?.topic ? `${attempt.quizId.topic} Quiz` : (attempt.title || 'Quiz'),
       topic: attempt.quizId?.topic || attempt.topic || 'General',
       difficulty: attempt.quizId?.difficulty || attempt.difficulty || 'Medium',
       date: attempt.completedAt || attempt.createdAt
    }));
  } catch (error) {
    console.error("Failed to fetch history:", error.message);
    return [];
  }
};

export const getDashboardStats = async () => {
  const history = await getQuizHistory();
  
  if (!history || history.length === 0) {
    return {
      totalQuizzes: 0,
      averageScore: 0,
      bestScore: 0,
      recentQuizzes: []
    };
  }
  
  const totalQuizzes = history.length;
  const scores = history.map(q => q.percentage || 0);
  const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / totalQuizzes);
  const bestScore = Math.max(...scores);
  
  const recentQuizzes = [...history].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  
  return {
    totalQuizzes,
    averageScore,
    bestScore,
    recentQuizzes
  };
};
