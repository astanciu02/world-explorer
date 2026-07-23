import React, { useState, useContext } from "react";
import { LanguageContext } from "../../store/Language/context.js"; // Import LanguageContext

export function WeatherForecast({ daysMap }) {
  const { t } = useContext(LanguageContext); // Consume LanguageContext
  const days = Object.keys(daysMap);
  const [selectedDay, setSelectedDay] = useState(days[0]);

  if (days.length === 0) return null;

  const predictions = daysMap[selectedDay] || [];

  return (
    <div className="weather-forecast">
      <h3 className="weather-forecast__title">{t("weatherForecastTitle")}</h3>

      <div className="weather-forecast__tabs">
        {days.map((day) => (
          <button
            key={day}
            className={`weather-forecast__tab ${selectedDay === day ? "weather-forecast__tab--active" : ""}`}
            onClick={() => setSelectedDay(day)}
          >
            {t(day)}
          </button>
        ))}
      </div>

      <div className="weather-forecast__list">
        {predictions.map((pred, index) => (
          <div key={index} className="weather-forecast__item">
            <span className="weather-forecast__hour">{pred.hour}</span>
            <img
              src={pred.icon}
              alt={pred.description}
              className="weather-forecast__icon"
            />
            <span className="weather-forecast__temp">{pred.temperature}°C</span>
            <span className="weather-forecast__desc">{pred.description}</span>
            <span className="weather-forecast__feel">
              {t("realFeelLabel", { temp: pred.realFeel })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WeatherForecast;
