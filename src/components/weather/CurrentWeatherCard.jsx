import React, { useContext } from "react";
import { LanguageContext } from "../../store/Language/context.js"; // Import LanguageContext

export function CurrentWeatherCard({ data }) {
  const { t } = useContext(LanguageContext); // Consume LanguageContext
  const { name, day, hour, temperature, realFeel, description, icon, windSpeed } = data;

  return (
    <div className="current-weather-card">
      <div className="current-weather-card__header">
        <h2 className="current-weather-card__city">{name}</h2>
        <p className="current-weather-card__datetime">
          <strong>{t(day)}</strong>, {hour}
        </p>
      </div>

      <div className="current-weather-card__main">
        <span className="current-weather-card__temp">{temperature}°C</span>
        <img
          src={icon}
          alt={description}
          className="current-weather-card__icon"
        />
      </div>

      <div className="current-weather-card__details">
        <p className="current-weather-card__description">{description}</p>
        <p>
          {t("realFeelLabel", { temp: realFeel })}
        </p>
        <p>
          {t("windLabel", { speed: windSpeed })}
        </p>
      </div>
    </div>
  );
}

export default CurrentWeatherCard;
