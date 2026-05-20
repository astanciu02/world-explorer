import React from "react";
import { useCityImages } from "../../hooks/useCityImages";
import { Camera } from "lucide-react";

/**
 * Galerie de imagini pentru un oras specific (folosita in CityDetails).
 * @param {string} city - numele orasului
 * @param {number} count - numarul de imagini (default 6)
 */
export function CityImageGallery({ city, count = 6 }) {
  const { images, loading, error } = useCityImages(city, count);

  if (loading) {
    return (
      <div className="city-gallery">
        <div className="city-gallery__skeleton-grid">
          {Array.from({ length: count }).map((_, i) => (
            <div key={i} className="city-gallery__skeleton-card">
              <div className="city-gallery__skeleton-shine" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error || images.length === 0) return null;

  return (
    <div className="city-gallery">
      <div className="city-gallery__grid">
        {images.map((img, index) => (
          <div
            key={img.id}
            className={`city-gallery__item ${index === 0 ? "city-gallery__item--featured" : ""}`}
          >
            <img
              src={img.url}
              alt={img.alt}
              className="city-gallery__img"
              loading="lazy"
            />
            <div className="city-gallery__credit">
              <Camera size={10} />
              <a
                href={img.photographerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="city-gallery__credit-link"
              >
                {img.photographer}
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
