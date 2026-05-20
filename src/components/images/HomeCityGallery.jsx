import React from "react";
import { useNavigate } from "react-router-dom";
import { useRandomCityImages } from "../../hooks/useRandomCityImages";
import { MapPin } from "lucide-react";

/**
 * Galerie de imagini random din orase populare pentru Home page.
 * Click pe imagine → navigheaza la /city/NumeOras
 */
export function HomeCityGallery() {
  const { cityImages, loading, error } = useRandomCityImages(8);
  const navigate = useNavigate();

  if (loading) {
    return (
      <section className="home-gallery">
        <div className="home-gallery__header">
          <h2 className="home-gallery__title">Destinații Populare</h2>
          <p className="home-gallery__subtitle">Explorează orașe din întreaga lume — click pentru detalii complete</p>
        </div>
        <div className="home-gallery__grid home-gallery__grid--skeleton">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="home-gallery__card home-gallery__card--skeleton">
              <div className="home-gallery__skeleton-img" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error || cityImages.length === 0) return null;

  return (
    <section className="home-gallery">
      <div className="home-gallery__header">
        <h2 className="home-gallery__title">Destinații Populare</h2>
        <p className="home-gallery__subtitle">
          Explorează orașe din întreaga lume — click pentru detalii complete
        </p>
      </div>

      <div className="home-gallery__grid">
        {cityImages.map(({ city, image }) => (
          <button
            key={city}
            className="home-gallery__card"
            onClick={() => navigate(`/city/${encodeURIComponent(city)}`)}
            aria-label={`Explorează ${city}`}
          >
            <img
              src={image.small}
              alt={image.alt}
              className="home-gallery__img"
              loading="lazy"
            />
            <div className="home-gallery__overlay">
              <div className="home-gallery__city-info">
                <MapPin size={14} className="home-gallery__pin-icon" />
                <span className="home-gallery__city-name">{city}</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
