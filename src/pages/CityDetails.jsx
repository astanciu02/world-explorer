import React, { useContext } from "react";
import { useParams } from "react-router-dom";
import Button from "react-bootstrap/Button";
import { Heart } from "lucide-react";
import { WeatherSection } from "../components/weather/WeatherSection";
import { CityImageGallery } from "../components/images/CityImageGallery";
import { GeminiTravelInfo } from "../components/ai/GeminiTravelInfo";
import { FavoritesContext } from "../store/Favorites/context";
import { addToFavorites, removeFromFavorites } from "../store/Favorites/actions";
import "../styles/city-details.css";

export function CityDetails() {
  const { city } = useParams();

  const { favoritesState, favoritesDispatch } = useContext(FavoritesContext);

  const isFavorite = favoritesState?.cities?.includes(city);

  function handleFavoriteClick() {
    if (isFavorite) {
      favoritesDispatch(removeFromFavorites(city));
    } else {
      favoritesDispatch(addToFavorites(city));
    }
  }

  return (
    <main className="city-details-page">

      {/* Header oras */}
      <div className="city-details__header">
        <div className="city-details__header-content">
          <h1 className="city-details__title">{city}</h1>
          <Button
            variant={isFavorite ? "danger" : "outline-light"}
            size="sm"
            className="city-details__fav-btn"
            onClick={handleFavoriteClick}
            aria-label={isFavorite ? "Elimină din favorite" : "Adaugă la favorite"}
          >
            <Heart
              size={16}
              strokeWidth={2}
              fill={isFavorite ? "currentColor" : "none"}
              aria-hidden="true"
            />
            <span>{isFavorite ? "În favorite" : "Adaugă la favorite"}</span>
          </Button>
        </div>
      </div>

      {/* Galerie imagini din oras (Unsplash) */}
      <section className="city-details__images-section">
        <CityImageGallery city={city} count={6} />
      </section>

      {/* Informatii turistice generate de Gemini AI */}
      <GeminiTravelInfo city={city} />

      {/* Sectiunea de vreme — vremea curenta + prognoza 7 zile */}
      <section className="city-details__weather-section">
        <div className="city-details__weather-header">
          <h2 className="city-details__weather-title">🌤 Vremea în {city}</h2>
        </div>
        <WeatherSection city={city} />
      </section>

    </main>
  );
}
