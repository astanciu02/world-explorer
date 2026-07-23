const API_KEY = process.env.REACT_APP_OPENWEATHER_API_KEY || "";

export function getCurrentWeatherEndpoint(city, lang = "ro") {
    return `https://api.openweathermap.org/data/2.5/weather?q=${city}&lang=${lang}&units=metric&appid=${API_KEY}`;
}

export function getForecastEndpoint(city, lang = "ro") {
    return `https://api.openweathermap.org/data/2.5/forecast?q=${city}&lang=${lang}&units=metric&appid=${API_KEY}`;
}
