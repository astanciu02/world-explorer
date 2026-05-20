import React from "react";

/**
 * Afiseaza vremea curenta pentru un oras:
 * temperatura, descriere, vant, real feel, icon.
 */
export function CurrentWeatherCard({ data }) {
  const { name, day, hour, temperature, realFeel, description, icon, windSpeed } = data;

  return (
    <div className="current-weather-card">
      <div className="current-weather-card__header">
        <h2 className="current-weather-card__city">{name}</h2>
        <p className="current-weather-card__datetime">
          <strong>{day}</strong>, {hour}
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
          Real feel: <strong>{realFeel}°C</strong>
        </p>
        <p>
          Vânt: <strong>{windSpeed} km/h</strong>
        </p>
      </div>
    </div>
  );
}
