import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

export async function generateGeminiResponse(prompt, options = {}) {
  const modelsToTry = [
    process.env.GEMINI_MODEL,
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash',
    'gemini-3.8-flash',
  ].filter(Boolean);

  // Remove duplicates while preserving order
  const uniqueModels = [...new Set(modelsToTry)];
  let lastError;

  for (const modelName of uniqueModels) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: 0.9,
          topP: 0.95,
        },
      });
      const result = await model.generateContent(prompt, options);
      console.log(`[Gemini AI] Success using model: ${modelName}`);
      return result.response.text();
    } catch (err) {
      lastError = err;
      console.warn(`[Gemini AI] ${modelName} failed (${err.message}), trying next model...`);
    }
  }

  throw lastError;
}

export default { generateGeminiResponse };
