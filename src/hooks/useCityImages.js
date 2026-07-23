import { useState, useEffect, useContext } from "react";
import { getImagesEndpoint } from "../services/api/endpoint-images";
import { SubscriptionContext } from "../store/Subscription/context";

export function useCityImages(city, count = 6) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { getUnsplashResolution } = useContext(SubscriptionContext);
  const resolution = getUnsplashResolution();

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
            url: resolution === "full" ? (img.urls.full || img.urls.regular) : img.urls.regular,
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
  }, [city, count, resolution]);

  return { images, loading, error, isHD: resolution === "full" };
}
