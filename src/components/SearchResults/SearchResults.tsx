import type { SearchWeatherResult } from '../../types/weather';
import { getWeatherDescription } from '../../utils/weatherCode';

import './SearchResults.css';

interface SearchResultsProps {
  result: SearchWeatherResult | null;
  isLoading: boolean;
  error: string | null;
}

export function SearchResults({ result, isLoading, error }: SearchResultsProps) {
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

  if (!result) {
    return (
      <section className="results">
        <p className="results__text">Введите название города, чтобы узнать погоду</p>
      </section>
    );
  }

  const unitSymbol = result.units === 'metric' ? '°C' : '°F';
  const weatherDescription = getWeatherDescription(result.weather.code);

  return (
    <section className="results">
      <div className="results__card">
        <h2 className="results__heading">{result.name}</h2>
        <p className="results__text">
          Температура: {result.weather.temp} {unitSymbol}
        </p>
        <p className="results__text">{weatherDescription}</p>
      </div>
    </section>
  );
}
