import React, { useContext, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import Button from "react-bootstrap/Button";
import { Heart } from "lucide-react";
import { WeatherSection } from "../components/weather/WeatherSection";
import { CityImageGallery } from "../components/images/CityImageGallery";
import { GeminiTravelInfo } from "../components/ai/GeminiTravelInfo";
import { FavoritesContext } from "../store/Favorites/context";
import { addToFavorites, removeFromFavorites } from "../store/Favorites/actions";
import { useWeather } from "../hooks/useWeather";
import { Page404 } from "./Page404";
import "../styles/city-details.css";

export function CityDetails() {
  const { city } = useParams();

  const { favoritesState, favoritesDispatch } = useContext(FavoritesContext);
  const { currentWeather, daysMap, loading, error } = useWeather(city);
  const hasTrackedRef = useRef(null);

  useEffect(() => {
    hasTrackedRef.current = null;
  }, [city]);

  useEffect(() => {
    if (!loading && !error && currentWeather && currentWeather.name && hasTrackedRef.current !== currentWeather.name) {
      hasTrackedRef.current = currentWeather.name;

      
      const event = new CustomEvent("track-city-view", {
        detail: { city: currentWeather.name },
      });
      window.dispatchEvent(event);
    }
  }, [loading, error, currentWeather]);

  const isFavorite = favoritesState?.cities?.includes(city);

  function handleFavoriteClick() {
    if (isFavorite) {
      favoritesDispatch(removeFromFavorites(city));
    } else {
      favoritesDispatch(addToFavorites(city));
    }
  }

  if (loading) {
    return (
      <main className="city-details-page" style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: "60vh", color: "#fff" }}>
        <div className="spinner-border text-light" role="status" style={{ width: "3rem", height: "3rem" }}>
          <span className="visually-hidden">Se încarcă...</span>
        </div>
        <p style={{ marginTop: "16px", fontSize: "1.2rem" }}>
          Se verifică destinația <strong>{city}</strong>...
        </p>
      </main>
    );
  }

  if (error === "CityNotFound") {
    return <Page404 />;
  }

  return (
    <main className="city-details-page">

      {}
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

      {}
      <section className="city-details__images-section">
        <CityImageGallery city={city} count={6} />
      </section>

      {}
      <GeminiTravelInfo city={city} />

      {}
      <section className="city-details__weather-section">
        <div className="city-details__weather-header">
          <h2 className="city-details__weather-title">🌤 Vremea în {city}</h2>
        </div>
        <WeatherSection
          city={city}
          currentWeather={currentWeather}
          daysMap={daysMap}
          loading={loading}
          error={error}
        />
      </section>

    </main>
  );
}
