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
export function WeatherSection({
  city,
  currentWeather: propCurrentWeather,
  daysMap: propDaysMap,
  loading: propLoading,
  error: propError,
}) {
  const hasProps =
    propCurrentWeather !== undefined ||
    propDaysMap !== undefined ||
    propLoading !== undefined ||
    propError !== undefined;

  const localWeather = useWeather(hasProps ? null : city);

  const activeCurrentWeather = hasProps ? propCurrentWeather : localWeather.currentWeather;
  const activeDaysMap = hasProps ? propDaysMap : localWeather.daysMap;
  const activeLoading = hasProps ? propLoading : localWeather.loading;
  const activeError = hasProps ? propError : localWeather.error;

  if (activeLoading) {
    return (
      <div className="weather-section weather-section--loading">
        <div className="weather-section__spinner" />
        <p>Se încarcă vremea pentru <strong>{city}</strong>...</p>
      </div>
    );
  }

  if (activeError) {
    if (activeError === "CityNotFound") return null;
    return (
      <div className="weather-section weather-section--error">
        <p>⚠️ {activeError}</p>
      </div>
    );
  }

  if (!activeCurrentWeather) return null;

  return (
    <div className="weather-section">
      <CurrentWeatherCard data={activeCurrentWeather} />
      {Object.keys(activeDaysMap).length > 0 && (
        <WeatherForecast daysMap={activeDaysMap} />
      )}
    </div>
  );
}
