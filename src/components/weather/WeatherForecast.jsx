import React, { useState } from "react";

/**
 * Afiseaza prognoza meteo grupata pe zile (max 7 zile).
 * daysMap = { "Luni": [...predictii], "Marti": [...], ... }
 */
export function WeatherForecast({ daysMap }) {
  const days = Object.keys(daysMap);
  const [selectedDay, setSelectedDay] = useState(days[0]);

  if (days.length === 0) return null;

  const predictions = daysMap[selectedDay] || [];

  return (
    <div className="weather-forecast">
      <h3 className="weather-forecast__title">Prognoză 7 zile</h3>

      {/* Tab-uri cu zilele saptamanii */}
      <div className="weather-forecast__tabs">
        {days.map((day) => (
          <button
            key={day}
            className={`weather-forecast__tab ${selectedDay === day ? "weather-forecast__tab--active" : ""}`}
            onClick={() => setSelectedDay(day)}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Predictiile pentru ziua selectata */}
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
              Real feel: <strong>{pred.realFeel}°C</strong>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
