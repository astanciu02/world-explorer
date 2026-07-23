import React, { useContext } from "react";
import { useWeather } from "../../hooks/useWeather";
import { CurrentWeatherCard } from "./CurrentWeatherCard";
import { WeatherForecast } from "./WeatherForecast";
import { SubscriptionContext } from "../../store/Subscription/context";
import { LanguageContext } from "../../store/Language/context.js"; // Import LanguageContext
import "../../styles/weather.css";

export function WeatherSection({
  city,
  currentWeather: propCurrentWeather,
  daysMap: propDaysMap,
  loading: propLoading,
  error: propError,
}) {
  const { getForecastDaysLimit } = useContext(SubscriptionContext);
  const { t } = useContext(LanguageContext); // Consume LanguageContext
  const forecastLimit = getForecastDaysLimit();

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
        <p>{t("weatherLoading", { city })}</p>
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

  // Filter daysMap based on subscription limit
  let filteredDaysMap = {};
  if (forecastLimit > 0) {
    const daysKeys = Object.keys(activeDaysMap);
    daysKeys.slice(0, forecastLimit).forEach((day) => {
      filteredDaysMap[day] = activeDaysMap[day];
    });
  }

  const hasForecast = Object.keys(filteredDaysMap).length > 0;

  return (
    <div className="weather-section">
      <CurrentWeatherCard data={activeCurrentWeather} />
      
      {forecastLimit === 0 ? (
        <div className="inline-ad-banner">
          <div className="inline-ad-banner__badge">{t("premiumBenefit")}</div>
          <h4 className="inline-ad-banner__title">{t("unlockForecast")}</h4>
          <p className="inline-ad-banner__desc">
            {t("unlockForecastDesc", { city })}
          </p>
          <a href="/pricing" className="inline-ad-banner__btn">{t("upgradeNow")}</a>
        </div>
      ) : (
        hasForecast && (
          <>
            <WeatherForecast daysMap={filteredDaysMap} />
            {forecastLimit === 3 && (
              <div style={{ textAlign: "center", marginTop: "16px", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                {t("limitedForecastDesc")} <a href="/pricing" style={{ color: "var(--color-accent)", textDecoration: "underline" }}>{t("upgradeNow")}</a>
              </div>
            )}
          </>
        )
      )}
    </div>
  );
}

export default WeatherSection;
