import { generateGeminiResponse } from '../gemini.js';

// Store recently asked questions per topic in memory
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
  ].slice(-40);
  recentQuestionsByTopic.set(key, updated);
}

/**
 * Main AI quiz generation service.
 */
export const generateQuestions = async (
  topic,
  difficulty,
  numQuestions,
  dbPreviousQuestions = []
) => {
  const cleanTopic = String(topic || '').trim();
  const cleanDifficulty = String(difficulty || 'Medium').trim();
  const count = Number(numQuestions);

  if (!cleanTopic) {
    throw new Error('Quiz topic is required');
  }

  if (!Number.isInteger(count) || count < 1 || count > 50) {
    throw new Error('Number of questions must be between 1 and 50');
  }

  const previousQuestions = [
    ...new Set([...getPreviousQuestions(cleanTopic), ...dbPreviousQuestions]),
  ];

  const avoidanceBlock =
    previousQuestions.length > 0
      ? `\nDO NOT REPEAT OR REPHRASE ANY OF THESE PREVIOUSLY ASKED QUESTIONS:\n${previousQuestions
          .slice(-30)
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
  const seed = Math.floor(Math.random() * 10000);
  const result = [];

  for (let i = 0; i < numQuestions; i++) {
    result.push({
      question: `[Q-${seed + i}] Which core concept is essential when working with ${cleanTopic} (${difficulty} level, Item ${i + 1})?`,
      options: shuffleArray([
        `Modular architecture and clean state management in ${cleanTopic}`,
        `Skipping input validation and error handling in ${cleanTopic}`,
        `Hardcoding sensitive secrets directly inside ${cleanTopic}`,
        `Disabling logging and testing in ${cleanTopic}`,
      ]),
      correctAnswer: `Modular architecture and clean state management in ${cleanTopic}`,
      explanation: `Modular architecture and proper state management ensure reliable ${cleanTopic} applications.`,
      difficulty,
    });
  }

  return result;
}
