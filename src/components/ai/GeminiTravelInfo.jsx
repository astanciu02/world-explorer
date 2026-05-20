import React, { useEffect } from "react";
import { useGemini } from "../../hooks/useGemini";
import {
  Landmark,
  Wallet,
  UtensilsCrossed,
  Lightbulb,
  Sun,
  Loader2,
  AlertCircle,
} from "lucide-react";

/**
 * Sectiunea de informatii turistice generata de Gemini AI.
 * Afiseaza: atractii, buget, mancare, sfaturi, cel mai bun moment de vizitat.
 * @param {string} city - numele orasului
 */
export function GeminiTravelInfo({ city }) {
  const { aiData, loading, error, fetchCityInfo } = useGemini();

  useEffect(() => {
    if (city) {
      fetchCityInfo(city);
    }
  }, [city, fetchCityInfo]);

  if (loading) {
    return (
      <div className="gemini-section gemini-section--loading">
        <div className="gemini-loading">
          <Loader2 size={32} className="gemini-loading__icon" />
          <p className="gemini-loading__text">
            AI-ul pregătește informații despre <strong>{city}</strong>...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="gemini-section gemini-section--error">
        <AlertCircle size={20} />
        <p>{error}</p>
        <button
          onClick={() => fetchCityInfo(city, true)}
          style={{
            marginTop: "12px",
            padding: "8px 20px",
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "0.9rem",
            fontWeight: "600"
          }}
        >
          🔄 Încearcă din nou
        </button>
      </div>
    );
  }

  if (!aiData) return null;

  return (
    <section className="gemini-section">
      <div className="gemini-section__header">
        <h2 className="gemini-section__title">Ghid Turistic — {city}</h2>
      </div>

      <div className="gemini-cards">

        {/* Atractii */}
        {aiData.attractions?.length > 0 && (
          <div className="gemini-card gemini-card--attractions">
            <div className="gemini-card__header">
              <Landmark size={20} className="gemini-card__icon" />
              <h3 className="gemini-card__title">Ce poți vizita</h3>
            </div>
            <ul className="gemini-card__list">
              {aiData.attractions.map((item, i) => (
                <li key={i} className="gemini-card__list-item">
                  <span className="gemini-card__list-bullet">→</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Buget */}
        {aiData.budget && (
          <div className="gemini-card gemini-card--budget">
            <div className="gemini-card__header">
              <Wallet size={20} className="gemini-card__icon" />
              <h3 className="gemini-card__title">Buget estimat</h3>
            </div>
            <div className="gemini-budget">
              <div className="gemini-budget__item">
                <span className="gemini-budget__label">Zilnic (all-in)</span>
                <span className="gemini-budget__value">{aiData.budget.budget_per_day}</span>
              </div>
              <div className="gemini-budget__item">
                <span className="gemini-budget__label">Cazare / noapte</span>
                <span className="gemini-budget__value">{aiData.budget.accommodation}</span>
              </div>
              <div className="gemini-budget__item">
                <span className="gemini-budget__label">Masă medie</span>
                <span className="gemini-budget__value">{aiData.budget.meals}</span>
              </div>
            </div>
          </div>
        )}

        {/* Mancare */}
        {aiData.food?.length > 0 && (
          <div className="gemini-card gemini-card--food">
            <div className="gemini-card__header">
              <UtensilsCrossed size={20} className="gemini-card__icon" />
              <h3 className="gemini-card__title">Unde mănânci</h3>
            </div>
            <ul className="gemini-card__list">
              {aiData.food.map((item, i) => (
                <li key={i} className="gemini-card__list-item">
                  <span className="gemini-card__list-bullet">🍽</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Sfaturi */}
        {aiData.tips && (
          <div className="gemini-card gemini-card--tips">
            <div className="gemini-card__header">
              <Lightbulb size={20} className="gemini-card__icon" />
              <h3 className="gemini-card__title">Sfaturi pentru turiști</h3>
            </div>
            <p className="gemini-card__text">{aiData.tips}</p>
          </div>
        )}

        {/* Cel mai bun moment */}
        {aiData.best_time && (
          <div className="gemini-card gemini-card--season">
            <div className="gemini-card__header">
              <Sun size={20} className="gemini-card__icon" />
              <h3 className="gemini-card__title">Cel mai bun moment</h3>
            </div>
            <p className="gemini-card__text">{aiData.best_time}</p>
          </div>
        )}

      </div>
    </section>
  );
}
