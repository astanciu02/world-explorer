const API_KEY = process.env.REACT_APP_UNSPLASH_API_KEY || "";


export function getImagesEndpoint(query, perPage = 6) {
  return `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=${perPage}&orientation=landscape&client_id=${API_KEY}`;
}

export { API_KEY as UNSPLASH_API_KEY };

