
export function windToKmPerHour(meterPerSec) {
  return (meterPerSec * 3600) / 1000;
}


export function getWeatherIcon(iconCode) {
  return `http://openweathermap.org/img/wn/${iconCode}@2x.png`;
}
