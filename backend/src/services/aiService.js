/**
 * Service to generate high-quality assessment quiz questions.
 * (Gemini AI removed; now solely relies on the local fallback generator)
 */
export const generateQuestions = async (topic, difficulty, numQuestions) => {
  console.log(`🤖 Generating mock questions for topic: "${topic}", difficulty: "${difficulty}", count: ${numQuestions}`);
  return generateFallbackQuestions(topic, difficulty, numQuestions);
};

/**
 * High-quality fallback generator when offline or if API key is not present
 */
function generateFallbackQuestions(topic, difficulty, numQuestions) {
  const cleanTopic = topic.trim();
  const normalizedTopic = cleanTopic.toLowerCase();

  // Curated templates for popular domains
  const domainLibraries = {
    react: [
      {
        question: "Which React Hook is primarily used for performing side effects in functional components?",
        options: ["useState", "useEffect", "useMemo", "useCallback"],
        correctAnswer: "useEffect",
        explanation: "useEffect lets you perform side effects like data fetching, subscriptions, or manually manipulating the DOM in function components.",
        difficulty: "Easy"
      },
      {
        question: "What is the key benefit of React's Virtual DOM reconciliation process?",
        options: [
          "It completely avoids browser repaints and reflows",
          "It computes the minimal set of actual DOM changes using a diffing algorithm",
          "It forces synchronous server-side rendering for every state update",
          "It stores all component states in localStorage automatically"
        ],
        correctAnswer: "It computes the minimal set of actual DOM changes using a diffing algorithm",
        explanation: "Reconciliation creates an in-memory diff between the previous and new virtual DOM trees to apply only the necessary real DOM mutations efficiently.",
        difficulty: "Medium"
      },
      {
        question: "When should you use `useCallback` instead of a plain inline function in React?",
        options: [
          "On every single function to maximize performance unconditionally",
          "When passing a callback to an optimized child component that relies on reference equality (e.g. React.memo)",
          "To trigger asynchronous state updates outside the render loop",
          "To automatically bind 'this' to functional components"
        ],
        correctAnswer: "When passing a callback to an optimized child component that relies on reference equality (e.g. React.memo)",
        explanation: "useCallback caches a function definition between renders to prevent unnecessary re-renders of memoized child components expecting stable function references.",
        difficulty: "Hard"
      }
    ],
    javascript: [
      {
        question: "What is the output of `typeof NaN` in JavaScript?",
        options: ["'number'", "'nan'", "'undefined'", "'object'"],
        correctAnswer: "'number'",
        explanation: "In JavaScript (ECMAScript specification), NaN ('Not-a-Number') is technically a numeric value according to IEEE 754 floating-point standards.",
        difficulty: "Easy"
      },
      {
        question: "How does the JavaScript Event Loop handle Promises (Microtasks) vs setTimeout (Macrotasks)?",
        options: [
          "Macrotasks always execute before any Microtasks in a tick",
          "All pending Microtasks are executed immediately after the current call stack completes and before the next Macrotask",
          "Both tasks execute in parallel on multi-core Web Worker threads",
          "Microtasks are placed in the Macrotask queue with priority weight"
        ],
        correctAnswer: "All pending Microtasks are executed immediately after the current call stack completes and before the next Macrotask",
        explanation: "The microtask queue (Promise callbacks, queueMicrotask) has higher priority and drains completely before the event loop picks the next macrotask (setTimeout, setInterval).",
        difficulty: "Hard"
      }
    ],
    python: [
      {
        question: "What is the difference between a Python list and a tuple?",
        options: [
          "Lists are immutable, whereas tuples are mutable",
          "Lists are mutable, whereas tuples are immutable",
          "Tuples can only store integers, while lists can store any object",
          "Lists use parentheses () and tuples use square brackets []"
        ],
        correctAnswer: "Lists are mutable, whereas tuples are immutable",
        explanation: "Lists can be modified (appended, modified, resized), while tuples cannot be changed after creation, making tuples hashable and memory-efficient.",
        difficulty: "Easy"
      }
    ]
  };

  for (const [key, questions] of Object.entries(domainLibraries)) {
    if (normalizedTopic.includes(key)) {
      if (questions.length >= numQuestions) {
        return questions.slice(0, numQuestions);
      }
    }
  }

  // Dynamic template generator for arbitrary topics
  const results = [];
  for (let i = 1; i <= numQuestions; i++) {
    results.push({
      question: `[Question ${i}] In the context of ${cleanTopic}, which statement best represents a key architectural principle for ${difficulty} level development?`,
      options: [
        `Option A for Question ${i}: Applying modular design patterns in ${cleanTopic}`,
        `Option B for Question ${i}: Coupling business logic directly`,
        `Option C for Question ${i}: Ignoring error boundaries`,
        `Option D for Question ${i}: Hardcoding configuration values`
      ],
      correctAnswer: `Option A for Question ${i}: Applying modular design patterns in ${cleanTopic}`,
      explanation: `Modular design is a standard best practice in ${cleanTopic}.`,
      difficulty: difficulty
    });
  }

  return results;
}
