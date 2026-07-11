export function getGeminiApiKey() {
  return process.env.REACT_APP_GEMINI_API_KEY || "";
}

export const GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-flash-latest",
  "gemini-3.5-flash",
  "gemini-flash-lite-latest",
  "gemini-2.0-flash",
];

export function getGeminiEndpoint(model = GEMINI_MODELS[0]) {
  const key = getGeminiApiKey();
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
}


