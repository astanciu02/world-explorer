export const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY || "AIzaSyAAx-8TLAYLRXec-TcXVSRONl-uQ6sN9vc";

export const GEMINI_MODELS = [
  "gemini-2.0-flash-lite",
  "gemini-2.0-flash",
  "gemini-1.5-flash-8b",
  "gemini-1.5-flash",
  "gemini-2.0-flash-exp",
];

/**
 * Returneaza URL-ul endpoint-ului Gemini pentru un model specific.
 * @param {string} model - numele modelului
 */
export function getGeminiEndpoint(model = GEMINI_MODELS[0]) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
}
