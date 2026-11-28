import { generateGeminiResponse } from '../gemini.js';

// Store recently asked questions per topic in memory so Gemini never repeats them
const recentQuestionsByTopic = new Map();

function getPreviousQuestions(topic) {
  return recentQuestionsByTopic.get(topic.toLowerCase()) || [];
}

function saveAskedQuestions(topic, newQuestions) {
  const key = topic.toLowerCase();
  const existing = recentQuestionsByTopic.get(key) || [];
  const updated = [
    ...existing,
    ...newQuestions.map((q) => q.question.trim()),
  ].slice(-40); // Keep last 40 questions per topic
  recentQuestionsByTopic.set(key, updated);
}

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

  const previousQuestions = getPreviousQuestions(cleanTopic);
  const avoidanceBlock =
    previousQuestions.length > 0
      ? `\nDO NOT REPEAT OR REPHRASE ANY OF THESE PREVIOUSLY ASKED QUESTIONS:\n${previousQuestions
          .map((q, i) => `${i + 1}. ${q}`)
          .join('\n')}\n`
      : '';

  const focusAngles = [
    'practical real-world scenarios and edge cases',
    'core internals, architecture, and under-the-hood behavior',
    'debugging, troubleshooting, and common pitfalls',
    'syntax, APIs, methods, and best practices',
    'performance optimization, security, and design patterns',
  ];
  const randomAngle =
    focusAngles[Math.floor(Math.random() * focusAngles.length)];

  console.log(
    `Generating quiz: ${cleanTopic} | ${cleanDifficulty} | ${count} questions (Excluding ${previousQuestions.length} previous)`
  );

  try {
    const prompt = `
You are an expert educational quiz generator.

Generate exactly ${count} fresh, unique multiple-choice questions.
Session Seed: ${Date.now()}-${Math.random().toString(36).substring(2, 8)}

Topic: ${cleanTopic}
Difficulty: ${cleanDifficulty}
Primary Focus Angle: ${randomAngle}
${avoidanceBlock}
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
1. Generate exactly ${count} completely new and unique questions.
2. Every question must be relevant to "${cleanTopic}" with a focus on ${randomAngle}.
3. Every question must have exactly four unique options.
4. Only one option must be correct.
5. correctAnswer must exactly match one of the four options.
6. Provide accurate explanations.
7. Match the requested difficulty level (${cleanDifficulty}).
8. Never repeat basic textbook questions if previously asked.
9. Do not include Markdown, code fences or extra text.
10. Return valid JSON only.
`;

    const response = await generateGeminiResponse(prompt);

    let cleanedResponse = response
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();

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

    const questions = parsed.questions.map((q, index) => {
      if (
        !q ||
        typeof q.question !== 'string' ||
        !q.question.trim() ||
        !Array.isArray(q.options) ||
        q.options.length !== 4 ||
        q.options.some(
          (option) => typeof option !== 'string' || !option.trim()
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
        difficulty: cleanDifficulty,
      };
    });

    // Save generated questions so next quiz on the same topic won't repeat them
    saveAskedQuestions(cleanTopic, questions);

    console.log('Gemini AI quiz generated successfully');
    return questions;
  } catch (error) {
    console.error('Gemini AI generation failed:', error.message);
    console.warn('Using existing local question library as fallback.');

    return generateFallbackQuestions(cleanTopic, cleanDifficulty, count);
  }
};

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateFallbackQuestions(topic, difficulty, numQuestions) {
  const cleanTopic = topic.trim();
  const normalizedTopic = cleanTopic.toLowerCase();

  const domainLibraries = {
    react: [
      {
        question: 'Which React Hook is primarily used for performing side effects in functional components?',
        options: ['useState', 'useEffect', 'useMemo', 'useCallback'],
        correctAnswer: 'useEffect',
        explanation: 'useEffect lets you perform side effects like data fetching, subscriptions, or manually manipulating the DOM in function components.',
        difficulty: 'Easy',
      },
      {
        question: "What is the key benefit of React's Virtual DOM reconciliation process?",
        options: [
          'It completely avoids browser repaints and reflows',
          'It computes the minimal set of actual DOM changes using a diffing algorithm',
          'It forces synchronous server-side rendering for every state update',
          'It stores all component states in localStorage automatically',
        ],
        correctAnswer: 'It computes the minimal set of actual DOM changes using a diffing algorithm',
        explanation: 'Reconciliation creates an in-memory diff between the previous and new virtual DOM trees to apply only the necessary real DOM mutations efficiently.',
        difficulty: 'Medium',
      },
      {
        question: 'When should you use `useCallback` instead of a plain inline function in React?',
        options: [
          'On every single function to maximize performance unconditionally',
          'When passing a callback to an optimized child component that relies on reference equality (e.g. React.memo)',
          'To trigger asynchronous state updates outside the render loop',
          "To automatically bind 'this' to functional components",
        ],
        correctAnswer: 'When passing a callback to an optimized child component that relies on reference equality (e.g. React.memo)',
        explanation: 'useCallback caches a function definition between renders to prevent unnecessary re-renders of memoized child components expecting stable function references.',
        difficulty: 'Hard',
      },
    ],
    javascript: [
      {
        question: 'What is the output of `typeof NaN` in JavaScript?',
        options: ["'number'", "'nan'", "'undefined'", "'object'"],
        correctAnswer: "'number'",
        explanation: 'In JavaScript, NaN is technically a numeric value according to the IEEE 754 floating-point standard.',
        difficulty: 'Easy',
      },
      {
        question: 'How does the JavaScript Event Loop handle Promises (Microtasks) vs setTimeout (Macrotasks)?',
        options: [
          'Macrotasks always execute before any Microtasks in a tick',
          'All pending Microtasks are executed immediately after the current call stack completes and before the next Macrotask',
          'Both tasks execute in parallel on multi-core Web Worker threads',
          'Microtasks are placed in the Macrotask queue with priority weight',
        ],
        correctAnswer: 'All pending Microtasks are executed immediately after the current call stack completes and before the next Macrotask',
        explanation: 'The microtask queue drains after the current JavaScript execution and before the next task is processed.',
        difficulty: 'Hard',
      },
    ],
    python: [
      {
        question: 'What is the difference between a Python list and a tuple?',
        options: [
          'Lists are immutable, whereas tuples are mutable',
          'Lists are mutable, whereas tuples are immutable',
          'Tuples can only store integers, while lists can store any object',
          'Lists use parentheses () and tuples use square brackets []',
        ],
        correctAnswer: 'Lists are mutable, whereas tuples are immutable',
        explanation: 'Lists can be modified, while tuples cannot be changed after creation.',
        difficulty: 'Easy',
      },
    ],
  };

  let pool = [];
  for (const [key, questions] of Object.entries(domainLibraries)) {
    if (normalizedTopic.includes(key)) {
      pool = shuffleArray(questions);
      break;
    }
  }

  const result = [];
  for (let i = 0; i < numQuestions; i++) {
    if (i < pool.length) {
      result.push({
        ...pool[i],
        options: shuffleArray(pool[i].options),
      });
    } else {
      result.push({
