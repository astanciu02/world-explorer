import { useState, useEffect } from "react";
import { getCurrentWeatherEndpoint, getForecastEndpoint } from "../services/api/endpoint-weather";
import { getDayOfTheWeek, getHour } from "../services/weather-services/utils/date";
import { getWeatherIcon, windToKmPerHour } from "../services/weather-services/utils/weather";

/**
 * Custom hook care fetches vremea curenta si prognoza pe 7 zile
 * pentru orasul primit ca argument.
 *
 * @param {string} city - numele orasului (ex: "Bucharest")
 * @returns {{ currentWeather, daysMap, loading, error }}
 */
export function useWeather(city) {
  const [currentWeather, setCurrentWeather] = useState(null);
  const [daysMap, setDaysMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!city) return;

    setLoading(true);
    setError(null);
    setCurrentWeather(null);
    setDaysMap({});

    const currentUrl = getCurrentWeatherEndpoint(city);
    const forecastUrl = getForecastEndpoint(city);

    Promise.all([
      fetch(currentUrl).then((res) => {
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error("CityNotFound");
          }
          throw new Error(`Orasul "${city}" nu a fost gasit.`);
        }
        return res.json();
      }),
      fetch(forecastUrl).then((res) => {
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error("CityNotFound");
          }
          throw new Error(`Prognoza pentru "${city}" nu a fost gasita.`);
        }
        return res.json();
      }),
    ])
      .then(([currentData, forecastData]) => {
        const { name, dt, main, weather, wind } = currentData;
        setCurrentWeather({
          name,
          day: getDayOfTheWeek(dt),
          hour: getHour(dt),
          temperature: Math.round(main.temp),
          realFeel: Math.round(main.feels_like),
          description: weather[0].description,
          icon: getWeatherIcon(weather[0].icon),
          windSpeed: Math.round(windToKmPerHour(wind.speed)),
        });

        const { list } = forecastData;
        const map = {};

        list.forEach((element) => {
          const day = getDayOfTheWeek(element.dt);
          if (map[day]) {
            map[day].push({
              hour: getHour(element.dt),
              temperature: Math.round(element.main.temp),
              realFeel: Math.round(element.main.feels_like),
              description: element.weather[0].description,
              icon: getWeatherIcon(element.weather[0].icon),
            });
          } else {
            map[day] = [
              {
                hour: getHour(element.dt),
                temperature: Math.round(element.main.temp),
                realFeel: Math.round(element.main.feels_like),
                description: element.weather[0].description,
                icon: getWeatherIcon(element.weather[0].icon),
              },
            ];
          }
        });

        setDaysMap(map);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [city]);

  return { currentWeather, daysMap, loading, error };
}
