import { useState, useEffect } from "react";
import { getImagesEndpoint } from "../services/api/endpoint-images";

/**
 * Hook custom pentru fetch imagini Unsplash pentru un oras.
 * @param {string} city - numele orasului
 * @param {number} count - numarul de imagini (default 6)
 * @returns {{ images, loading, error }}
 */
export function useCityImages(city, count = 6) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!city) return;

    setLoading(true);
    setError(null);
    setImages([]);

    const url = getImagesEndpoint(city, count);

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Nu s-au putut încărca imaginile pentru "${city}".`);
        return res.json();
      })
      .then((data) => {
        const results = data.results || [];
        setImages(
          results.map((img) => ({
            id: img.id,
            url: img.urls.regular,
            thumb: img.urls.thumb,
            small: img.urls.small,
            alt: img.alt_description || city,
            photographer: img.user?.name || "Unknown",
            photographerUrl: img.user?.links?.html || "#",
          }))
        );
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [city, count]);

  return { images, loading, error };
}
