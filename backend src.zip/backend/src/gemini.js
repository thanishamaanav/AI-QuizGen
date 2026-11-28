import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

/**
 * Generate a response from Gemini
 * @param {string} prompt - The user prompt.
 * @param {object} [options] - Optional generation parameters.
 * @returns {Promise<string>} The generated text.
 */
export async function generateGeminiResponse(prompt, options = {}) {
  try {
    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        temperature: 0.9,
        topP: 0.95,
      },
    });
    const result = await model.generateContent(prompt, options);
    return result.response.text();
  } catch (err) {
    console.error(`[Gemini AI] Error calling ${process.env.GEMINI_MODEL || 'gemini-2.5-flash'}:`, err);
    throw err;
  }
}

export default { generateGeminiResponse };
