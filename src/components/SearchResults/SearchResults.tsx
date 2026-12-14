import type { SearchWeatherResult } from '../../types/weather';
import { getWeatherDescription } from '../../utils/weatherCode';
import './SearchResults.css';

interface SearchResultsProps {
  result: SearchWeatherResult | null;
  isLoading: boolean;
  error: string | null;
  isSaved: boolean;
  onSave: () => void;
}

export function SearchResults({ result, isLoading, error, isSaved, onSave }: SearchResultsProps) {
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
        <p className="results__text">Погода: {weatherDescription}</p>
        <button className="results__save-button" type="button" onClick={onSave}>
          {isSaved ? 'Обновить в сохранённых' : 'Сохранить'}
        </button>
      </div>
    </section>
  );
}
