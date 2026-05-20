const API_KEY = "sJv53wJNpyWMEO7Z2IG4l8YdHoVRdFJUX1hIWabdhds";

/**
 * Returneaza URL-ul Unsplash pentru cautarea de imagini dupa query.
 * @param {string} query - termenul de cautare (ex: "Bucharest city")
 * @param {number} perPage - numarul de imagini (default 6)
 */
export function getImagesEndpoint(query, perPage = 6) {
  return `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=${perPage}&orientation=landscape&client_id=${API_KEY}`;
}

export { API_KEY as UNSPLASH_API_KEY };
