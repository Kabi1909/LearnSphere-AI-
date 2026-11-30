import { GoogleGenAI } from '@google/genai';
import { env, hasGemini } from './env.js';

let geminiClient = null;
let vertexExpressClient = null;

const apiKey = env.GEMINI_API_KEY?.trim() || '';
const isAuthKeyPrefix = apiKey.startsWith('AQ.');

if (hasGemini && apiKey) {
  // Primary: standard Gemini Developer API (supports both legacy AIza... and new AI Studio AQ... keys)
  geminiClient = new GoogleGenAI({ apiKey });

  // Secondary: Vertex AI Express Mode (also uses AQ... keys when provisioned via Vertex Express)
  if (isAuthKeyPrefix) {
    vertexExpressClient = new GoogleGenAI({ vertexai: true, apiKey });
  }
}

export const generateGeminiContent = async (params) => {
  if (!geminiClient) {
    throw new Error('Gemini client is not configured');
  }

  try {
    return await geminiClient.models.generateContent(params);
  } catch (primaryErr) {
    const isAuthError = primaryErr?.status === 401 || primaryErr?.status === 403;
    if (vertexExpressClient && isAuthError) {
      try {
        return await vertexExpressClient.models.generateContent(params);
      } catch (vertexErr) {
        console.error(
          '[Gemini Fallback Attempt Failed]',
          `AI Studio: ${primaryErr?.status || ''} ${primaryErr?.message || primaryErr}`,
          `| Vertex Express: ${vertexErr?.status || ''} ${vertexErr?.message || vertexErr}`
        );
        throw primaryErr;
      }
    }
    throw primaryErr;
  }
};

export { geminiClient, hasGemini, isAuthKeyPrefix };
