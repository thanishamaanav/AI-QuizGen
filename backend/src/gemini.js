
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

export async function generateGeminiResponse(prompt, options = {}) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing in backend .env file');
  }

  if (!prompt || typeof prompt !== 'string') {
    throw new Error('A valid Gemini prompt is required');
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);

    const modelName =
      process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    const model = genAI.getGenerativeModel({
      model: modelName
    });

    const result = await model.generateContent(prompt, options);

    return result.response.text();

  } catch (error) {
    console.error('Gemini API Error:', error.message);
    throw error;
  }
}
