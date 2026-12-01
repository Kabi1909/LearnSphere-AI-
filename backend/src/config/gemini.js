import { GoogleGenAI } from '@google/genai';
import { env, hasGemini } from './env.js';

const FALLBACK_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
  'gemini-3-flash-preview',
  'gemini-2.5-flash',
];

let standardClient = null;
let vertexExpressClient = null;

const apiKey = env.GEMINI_API_KEY?.trim() || '';
const isAuthKeyPrefix = apiKey.startsWith('AQ.');

if (hasGemini && apiKey) {
  // Standard Gemini Developer API (supports AIza... keys and newer AI Studio keys)
  standardClient = new GoogleGenAI({ apiKey });

  // Vertex AI Express Mode (for AQ... keys provisioned via Vertex Express)
  if (isAuthKeyPrefix) {
    vertexExpressClient = new GoogleGenAI({ vertexai: true, apiKey });
  }
}

const geminiClient = vertexExpressClient || standardClient;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isModelNotFoundError = (err) => {
  const msg = String(err?.message || '').toLowerCase();
  return (
    err?.status === 404 ||
    msg.includes('not found') ||
    msg.includes('not_found') ||
    msg.includes('not supported for generatecontent') ||
    msg.includes('invalid model')
  );
};

const isTransientCapacityError = (err) => {
  const status = err?.status;
  const msg = String(err?.message || '').toLowerCase();
  return (
    status === 503 ||
    status === 502 ||
    status === 500 ||
    status === 429 ||
    msg.includes('high demand') ||
    msg.includes('unavailable') ||
    msg.includes('overloaded') ||
    msg.includes('resource_exhausted') ||
    msg.includes('try again later')
  );
};

export const formatGeminiErrorReason = (err) => {
  const status = err?.status;
  const raw = String(err?.message || err || '').trim();
  const lower = raw.toLowerCase();

  if (status === 503 || lower.includes('high demand') || lower.includes('unavailable')) {
    return 'Google Gemini servers are experiencing temporary high demand (HTTP 503) — please retry in a few seconds';
  }
  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return 'Quota or rate limit exceeded (429)';
  }
  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('unauthenticated')
  ) {
    return `API key authentication or permission error (${status || '401/403'})`;
  }
  if (isModelNotFoundError(err)) {
    return `Model "${err?._attemptedModel || env.GEMINI_MODEL}" not found or unsupported (404)`;
  }
  if (status) {
    return `HTTP ${status}: ${raw.slice(0, 140)}`;
  }
  return raw ? raw.slice(0, 140) : 'Network or upstream error';
};

export const generateGeminiContent = async (params) => {
  if (!geminiClient) {
    throw new Error('Gemini client is not configured');
  }

  // For AQ. keys, try Vertex Express Mode first, then standard Gemini Developer API
  const clients =
    isAuthKeyPrefix && vertexExpressClient
      ? [
          { label: 'Vertex Express', client: vertexExpressClient },
          { label: 'AI Studio', client: standardClient },
        ]
      : [{ label: 'AI Studio', client: standardClient }];

  const modelsToTry = Array.from(
    new Set([params.model || env.GEMINI_MODEL, ...FALLBACK_MODELS].filter(Boolean))
  );

  let primaryErr = null;
  let transientErr = null;
  let lastErr = null;

  for (const { label, client } of clients) {
    if (!client) continue;

    let tryNextClient = false;

    for (let i = 0; i < modelsToTry.length; i += 1) {
      const model = modelsToTry[i];
      const maxAttempts = i === 0 ? 2 : 1;

      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
          return await client.models.generateContent({ ...params, model });
        } catch (err) {
          if (err && typeof err === 'object') {
            err._attemptedModel = model;
          }
          if (!primaryErr) primaryErr = err;
          lastErr = err;

          console.error(
            `[Gemini Attempt Failed] (${label} · ${model} · try ${attempt}/${maxAttempts})`,
            err?.status || '',
            err?.message || err
          );

          if (isTransientCapacityError(err)) {
            transientErr = transientErr || err;
            if (attempt < maxAttempts) {
              await sleep(700 + Math.floor(Math.random() * 400));
              continue;
            }
            break; // Try next fallback model on this working endpoint
          }

          if (isModelNotFoundError(err)) {
            break; // Try next fallback model
          }

          // Auth/endpoint/argument error — switch to alternate client endpoint
          tryNextClient = true;
          break;
        }
      }

      if (tryNextClient) break;
    }

    // If the primary endpoint hit a transient 503/429 error, it already authenticated cleanly — no need to fall back to an incompatible secondary endpoint.
    if (transientErr) break;
  }

  throw transientErr || primaryErr || lastErr;
};

export { geminiClient, hasGemini, isAuthKeyPrefix };
