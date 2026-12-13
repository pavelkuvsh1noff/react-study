import type { WeatherData } from '../../types/weather';
import type { UnitSystem } from '../SearchForm/SearchForm';
import './SearchResults.css';

interface SearchResultsProps {
  weather: WeatherData | null;
  unit: UnitSystem;
  isLoading: boolean;
  error: string | null;
}

export function SearchResults({ weather, unit, isLoading, error }: SearchResultsProps) {
  if (isLoading) {
    return (
      <section className="results">
        <p className="results__status">Загрузка данных о погоде...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="results">
        <p className="results__error">{error}</p>
      </section>
    );
  }

  if (!weather) {
    return (
      <section className="results">
        <p className="results__empty">Введите название города, чтобы узнать погоду</p>
      </section>
    );
  }

  const windUnit = unit === 'metric' ? 'м/с' : 'mph';

  return (
    <section className="results">
      <h2 className="results__city">{weather.cityName}</h2>
      <div className="results__card">
        <p className="results__temp">
          Температура: {weather.current.temperature_2m} {weather.current_units.temperature_2m}
        </p>
        <p className="results__wind">
          Ветер: {weather.current.wind_speed_10m} {windUnit}
        </p>
      </div>
    </section>
  );
}
