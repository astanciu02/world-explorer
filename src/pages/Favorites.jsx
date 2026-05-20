import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { FavoritesContext } from "../store/Favorites/context";
import { removeFromFavorites } from "../store/Favorites/actions";
import { useCityPreview } from "../hooks/useCityPreview";
import { MapPin, Trash2, Thermometer, Globe } from "lucide-react";
import "../styles/favorites.css";

/* ── Sub-component: un singur card cu preview ── */
function FavoriteCard({ cityName, onRemove, onClick }) {
  const { image, weather, loading } = useCityPreview(cityName);

  return (
    <div
      className="fav-card"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
      aria-label={`Explorează ${cityName}`}
    >
      {/* Imagine de fundal */}
      <div className="fav-card__img-wrap">
        {loading && <div className="fav-card__skeleton" />}
        {!loading && image && (
          <img
            src={image.small}
            alt={image.alt}
            className="fav-card__img"
            loading="lazy"
          />
        )}
        {!loading && !image && (
          <div className="fav-card__no-img">🌍</div>
        )}
        {/* Overlay gradient */}
        <div className="fav-card__overlay" />
      </div>

      {/* Informatii suprapuse pe imagine */}
      <div className="fav-card__body">
        {/* Randul de sus: nume oras + buton stergere */}
        <div className="fav-card__top">
          <div className="fav-card__name-wrap">
            <MapPin size={14} className="fav-card__pin" />
            <span className="fav-card__name">{cityName}</span>
          </div>
          <button
            className="fav-card__remove"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            aria-label={`Șterge ${cityName} din favorite`}
          >
            <Trash2 size={14} strokeWidth={2} />
          </button>
        </div>

        {/* Randul de jos: tara + temperatura */}
        {weather && (
          <div className="fav-card__meta">
            {weather.country && (
              <span className="fav-card__country">
                <Globe size={12} className="fav-card__meta-icon" />
                {weather.country}
              </span>
            )}
            <span className="fav-card__temp">
              <Thermometer size={12} className="fav-card__meta-icon" />
              {weather.temp}°C · {weather.description}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Pagina Favorites ── */
export function Favorites() {
  const { favoritesState, favoritesDispatch } = useContext(FavoritesContext);
  const navigate = useNavigate();

  function handleCityClick(city) {
    navigate(`/city/${city}`);
  }

  function handleRemove(city) {
    favoritesDispatch(removeFromFavorites(city));
  }

  return (
    <main className="fav-page">
      <div className="fav-page__header">
        <h1 className="fav-page__title">❤️ Favorite</h1>
        <p className="fav-page__subtitle">
          {favoritesState.cities.length > 0
            ? `${favoritesState.cities.length} oraș${favoritesState.cities.length > 1 ? "e" : ""} salvat${favoritesState.cities.length > 1 ? "e" : ""}`
            : "Niciun oraș salvat încă"}
        </p>
      </div>

      {favoritesState.cities.length === 0 ? (
        <div className="fav-page__empty">
          <span className="fav-page__empty-icon">🌍</span>
          <p>Nu ai adăugat niciun oraș la favorite.</p>
          <p>Explorează și apasă ❤️ pe orice oraș!</p>
        </div>
      ) : (
        <div className="fav-page__grid">
          {favoritesState.cities.map((cityName) => (
            <FavoriteCard
              key={cityName}
              cityName={cityName}
              onClick={() => handleCityClick(cityName)}
              onRemove={() => handleRemove(cityName)}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export default Favorites;
