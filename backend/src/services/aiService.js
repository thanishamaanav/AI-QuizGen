
import { generateGeminiResponse } from '../gemini.js';

/**
 * Main AI quiz generation service.
 * Gemini is the primary generator.
 * Existing question library is the backup generator.
 */
export const generateQuestions = async (topic, difficulty, numQuestions) => {
  const cleanTopic = String(topic || '').trim();
  const cleanDifficulty = String(difficulty || 'Medium').trim();
  const count = Number(numQuestions);

  if (!cleanTopic) {
    throw new Error('Quiz topic is required');
  }

  if (!Number.isInteger(count) || count < 1 || count > 50) {
    throw new Error('Number of questions must be between 1 and 50');
  }

  console.log(
    `Generating quiz: ${cleanTopic} | ${cleanDifficulty} | ${count} questions`
  );

  try {
    // PRIMARY: Generate questions using Gemini AI
    const prompt = `
You are an expert educational quiz generator.

Generate exactly ${count} multiple-choice questions.

Topic: ${cleanTopic}
Difficulty: ${cleanDifficulty}

Return ONLY valid JSON in this exact format:

{
  "questions": [
    {
      "question": "Question text",
      "options": [
        "Option A",
        "Option B",
        "Option C",
        "Option D"
      ],
      "correctAnswer": "Exact correct option",
      "explanation": "Clear explanation of the correct answer",
      "difficulty": "${cleanDifficulty}"
    }
  ]
}

STRICT RULES:
1. Generate exactly ${count} questions.
2. Every question must be relevant to the given topic.
3. Every question must have exactly four unique options.
4. Only one option must be correct.
5. correctAnswer must exactly match one of the four options.
6. Provide accurate explanations.
7. Match the requested difficulty level.
8. Do not repeat questions.
9. Do not include Markdown, code fences or extra text.
10. Return valid JSON only.
`;

    const response = await generateGeminiResponse(prompt);

    // Remove Markdown code fences if Gemini includes them
    let cleanedResponse = response
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();

    // Extract JSON if extra text is returned
    const startIndex = cleanedResponse.indexOf('{');
    const endIndex = cleanedResponse.lastIndexOf('}');

    if (startIndex === -1 || endIndex === -1) {
      throw new Error('Gemini did not return valid JSON');
    }

    cleanedResponse = cleanedResponse.slice(startIndex, endIndex + 1);

    const parsed = JSON.parse(cleanedResponse);

    if (
      !parsed ||
      !Array.isArray(parsed.questions) ||
      parsed.questions.length !== count
    ) {
      throw new Error('Gemini returned an incorrect question count');
    }

    // Validate and normalize every question
    const questions = parsed.questions.map((q, index) => {
      if (
        !q ||
        typeof q.question !== 'string' ||
        !q.question.trim() ||
        !Array.isArray(q.options) ||
        q.options.length !== 4 ||
        q.options.some(
          option => typeof option !== 'string' || !option.trim()
        ) ||
        new Set(q.options).size !== 4 ||
        typeof q.correctAnswer !== 'string' ||
        !q.options.includes(q.correctAnswer) ||
        typeof q.explanation !== 'string' ||
        !q.explanation.trim()
      ) {
        throw new Error(`Invalid Gemini question format at question ${index + 1}`);
      }

      return {
        question: q.question.trim(),
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation.trim(),
        difficulty: cleanDifficulty
      };
    });

    console.log('Gemini AI quiz generated successfully');

    return questions;

  } catch (error) {
    console.error('Gemini AI generation failed:', error.message);
    console.warn('Using existing local question library as fallback.');

    // BACKUP: Use existing question libraries
    return generateFallbackQuestions(
      cleanTopic,
      cleanDifficulty,
      count
    );
  }
};

/**
 * Existing local fallback question generator.
 * Used when Gemini is unavailable or returns invalid data.
 */
function generateFallbackQuestions(topic, difficulty, numQuestions) {
  const cleanTopic = topic.trim();
  const normalizedTopic = cleanTopic.toLowerCase();

  // Existing curated question libraries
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
        explanation: "In JavaScript, NaN is technically a numeric value according to the IEEE 754 floating-point standard.",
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
        explanation: "The microtask queue drains after the current JavaScript execution and before the next task is processed.",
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
        explanation: "Lists can be modified, while tuples cannot be changed after creation.",
        difficulty: "Easy"
      }
    ]
  };

  // Return existing curated questions when enough are available
  for (const [key, questions] of Object.entries(domainLibraries)) {
    if (normalizedTopic.includes(key) && questions.length >= numQuestions) {
      return questions.slice(0, numQuestions).map(q => ({
        ...q,
        options: [...q.options],
        difficulty
      }));
    }
  }

  // Generic backup for other topics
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
      difficulty
    });
  }

  return results;
}
