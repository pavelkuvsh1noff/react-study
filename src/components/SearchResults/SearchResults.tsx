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
        <p className="results__text">Загрузка данных о погоде...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="results">
        <p className="results__text">{error}</p>
      </section>
    );
  }

  if (!weather) {
    return (
      <section className="results">
        <p className="results__text">Введите название города, чтобы узнать погоду</p>
      </section>
    );
  }

  const windUnit = unit === 'metric' ? 'м/с' : 'mph';

  return (
    <section className="results">
      <div className="results__card">
        <h2 className="results__heading">{weather.cityName}</h2>
        <p className="results__text">
          Температура: {weather.current.temperature_2m} {weather.current_units.temperature_2m}
        </p>
        <p className="results__text">
          Ветер: {weather.current.wind_speed_10m} {windUnit}
        </p>
      </div>
    </section>
  );
}
