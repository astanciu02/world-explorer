import React from "react";
import { useWeather } from "../../hooks/useWeather";
import { CurrentWeatherCard } from "./CurrentWeatherCard";
import { WeatherForecast } from "./WeatherForecast";

/**
 * Container principal care:
 *  - foloseste hook-ul useWeather pentru a fetch datele
 *  - gestioneaza starea de loading si eroare
 *  - randeaza CurrentWeatherCard + WeatherForecast
 */
export function WeatherSection({ city }) {
  const { currentWeather, daysMap, loading, error } = useWeather(city);

  if (loading) {
    return (
      <div className="weather-section weather-section--loading">
        <div className="weather-section__spinner" />
        <p>Se încarcă vremea pentru <strong>{city}</strong>...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="weather-section weather-section--error">
        <p>⚠️ {error}</p>
      </div>
    );
  }

  if (!currentWeather) return null;

  return (
    <div className="weather-section">
      <CurrentWeatherCard data={currentWeather} />
      {Object.keys(daysMap).length > 0 && (
        <WeatherForecast daysMap={daysMap} />
      )}
    </div>
  );
}
