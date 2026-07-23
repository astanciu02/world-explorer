import React, { useContext, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import Button from "react-bootstrap/Button";
import { Heart } from "lucide-react";
import { WeatherSection } from "../components/weather/WeatherSection";
import { CityImageGallery } from "../components/images/CityImageGallery";
import { GeminiTravelInfo } from "../components/ai/GeminiTravelInfo";
import { FavoritesContext } from "../store/Favorites/context";
import { SubscriptionContext } from "../store/Subscription/context"; // Import SubscriptionContext
import { LanguageContext } from "../store/Language/context.js"; // Import LanguageContext
import { addToFavorites, removeFromFavorites } from "../store/Favorites/actions";
import { useWeather } from "../hooks/useWeather";
import { useTrackSearch } from "../hooks/useTrackSearch"; // Import useTrackSearch hook
import { Page404 } from "./Page404";
import "../styles/city-details.css";

export function CityDetails() {
  const { city } = useParams();

  const { favoritesState, favoritesDispatch } = useContext(FavoritesContext);
  const { t } = useContext(LanguageContext); // Consume LanguageContext
  const { currentWeather, daysMap, loading, error } = useWeather(city);
  const hasTrackedRef = useRef(null);
  const trackSearch = useTrackSearch();
  const hasTrackedSearchRef = useRef(null);

  useEffect(() => {
    hasTrackedRef.current = null;
    hasTrackedSearchRef.current = null;
  }, [city]);

  useEffect(() => {
    if (!loading) {
      if (!error && currentWeather && currentWeather.name && hasTrackedSearchRef.current !== city) {
        hasTrackedSearchRef.current = city;
        trackSearch(city);
      } else if (error === "CityNotFound" && hasTrackedSearchRef.current !== city) {
        hasTrackedSearchRef.current = city;
        trackSearch("[invalid]:" + city);
      }
    }
  }, [loading, error, currentWeather, city, trackSearch]);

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
  const { canSaveFavorite } = useContext(SubscriptionContext);
  const [showFavLimitModal, setShowFavLimitModal] = useState(false);

  function handleFavoriteClick() {
    if (isFavorite) {
      favoritesDispatch(removeFromFavorites(city));
    } else {
      const currentCount = favoritesState?.cities?.length || 0;
      if (canSaveFavorite(currentCount)) {
        favoritesDispatch(addToFavorites(city));
      } else {
        setShowFavLimitModal(true);
      }
    }
  }

  if (loading) {
    return (
      <main className="city-details-page" style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: "60vh", color: "#fff" }}>
        <div className="spinner-border text-light" role="status" style={{ width: "3rem", height: "3rem" }}>
          <span className="visually-hidden">{t("loading")}</span>
        </div>
        <p style={{ marginTop: "16px", fontSize: "1.2rem" }}>
          {t("checkingDestination", { city })}
        </p>
      </main>
    );
  }

  if (error === "CityNotFound") {
    return <Page404 />;
  }

  return (
    <main className="city-details-page page-transition">

      {}
      <div className="city-details__header">
        <div className="city-details__header-content">
          <h1 className="city-details__title">{city}</h1>
          <Button
            variant={isFavorite ? "danger" : "outline-light"}
            size="sm"
            className="city-details__fav-btn"
            onClick={handleFavoriteClick}
            aria-label={isFavorite ? t("removeFromFavorites") : t("addToFavorites")}
          >
            <Heart
              size={16}
              strokeWidth={2}
              fill={isFavorite ? "currentColor" : "none"}
              aria-hidden="true"
            />
            <span>{isFavorite ? t("inFavorites") : t("addToFavorites")}</span>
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
          <h2 className="city-details__weather-title">🌤 {t("weatherTitle", { city })}</h2>
        </div>
        <WeatherSection
          city={city}
          currentWeather={currentWeather}
          daysMap={daysMap}
          loading={loading}
          error={error}
        />
      </section>

      {/* Favorites Limit Modal */}
      {showFavLimitModal && (
        <div className="checkout-overlay" onClick={() => setShowFavLimitModal(false)}>
          <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: "center", padding: "10px 0" }}>
              <span style={{ fontSize: "3rem" }}>🔒</span>
              <h3 style={{ marginTop: 16, fontWeight: 700, fontFamily: "var(--font-display)" }}>{t("limitModalTitle")}</h3>
              <p className="text-muted" style={{ marginTop: 12, fontSize: "0.95rem", lineHeight: "1.5" }}>
                {t("limitModalDesc", { count: favoritesState?.cities?.length })}
              </p>
              <div style={{ display: "flex", gap: "12px", marginTop: "24px", justifyContent: "center" }}>
                <button 
                  className="pricing-card__btn" 
                  onClick={() => setShowFavLimitModal(false)}
                  style={{ width: "auto", padding: "10px 20px" }}
                >
                  {t("close")}
                </button>
                <a 
                  href="/pricing" 
                  className="checkout-form__btn"
                  style={{ width: "auto", padding: "10px 20px", marginTop: 0 }}
                >
                  {t("viewPlans")}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}
