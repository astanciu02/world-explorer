import { useState, useEffect } from "react";
import { getImagesEndpoint } from "../services/api/endpoint-images";

const POPULAR_CITIES = [
  "Paris",
  "Tokyo",
  "New York",
  "Bucharest",
  "Barcelona",
  "Rome",
  "London",
  "Sydney",
  "Dubai",
  "Amsterdam",
  "Prague",
  "Vienna",
];

/**
 * Hook custom care fetches imagini random din orase populare pentru Home page.
 * @param {number} count - numarul de orase de afisat (default 8)
 * @returns {{ cityImages, loading, error }}
 *   cityImages = [{ city, image: { url, alt, photographer, photographerUrl } }]
 */
export function useRandomCityImages(count = 8) {
  const [cityImages, setCityImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const shuffled = [...POPULAR_CITIES].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, count);

    const promises = selected.map((city) =>
      fetch(getImagesEndpoint(city, 1))
        .then((res) => {
          if (!res.ok) return null;
          return res.json();
        })
        .then((data) => {
          const img = data?.results?.[0];
          if (!img) return null;
          return {
            city,
            image: {
              url: img.urls.regular,
              small: img.urls.small,
              alt: img.alt_description || city,
              photographer: img.user?.name || "Unknown",
              photographerUrl: img.user?.links?.html || "#",
            },
          };
        })
        .catch(() => null)
    );

    Promise.all(promises)
      .then((results) => {
        setCityImages(results.filter(Boolean));
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [count]);

  return { cityImages, loading, error };
}
