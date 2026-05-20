import { useState, useEffect } from "react";
import { getImagesEndpoint } from "../services/api/endpoint-images";
import { getCurrentWeatherEndpoint } from "../services/api/endpoint-weather";
import { getWeatherIcon } from "../services/weather-services/utils/weather";

/**
 * Hook pentru preview-ul unui oras in pagina Favorites.
 * Aduce: o singura imagine Unsplash + temperatura + tara + icon vreme.
 *
 * @param {string} city - numele orasului
 * @returns {{ image, weather, loading }}
 */
export function useCityPreview(city) {
  const [image, setImage] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!city) return;

    setLoading(true);
    setImage(null);
    setWeather(null);

    const imgUrl = getImagesEndpoint(city, 1);
    const wtUrl = getCurrentWeatherEndpoint(city);

    Promise.all([
      fetch(imgUrl)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch(wtUrl)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([imgData, wtData]) => {
      if (imgData?.results?.length > 0) {
        const img = imgData.results[0];
        setImage({
          url: img.urls.regular,
          small: img.urls.small,
          alt: img.alt_description || city,
        });
      }

      if (wtData) {
        setWeather({
          temp: Math.round(wtData.main.temp),
          description: wtData.weather[0].description,
          icon: getWeatherIcon(wtData.weather[0].icon),
          country: wtData.sys?.country || "",
        });
      }

      setLoading(false);
    });
  }, [city]);

  return { image, weather, loading };
}
