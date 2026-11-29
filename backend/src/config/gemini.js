import { GoogleGenAI } from '@google/genai';
import { env, hasGemini } from './env.js';

let geminiClient = null;

if (hasGemini) {
  geminiClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
}

export { geminiClient, hasGemini };
