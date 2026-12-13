/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */

import { useEffect, useState } from 'react';
import './App.css';
import { SearchForm, type UnitSystem } from './components/SearchForm/SearchForm';
import { SearchResults } from './components/SearchResults/SearchResults';
import type { WeatherData } from './types/weather';
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';

const GEO_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';

function CrashTest({ shouldCrash }: { shouldCrash: boolean }) {
  if (shouldCrash) {
    throw new Error('Тестовая ошибка рендера для проверки ErrorBoundary!');
  }
  return null;
}

export function App() {
  const [unit, setUnit] = useState<UnitSystem>('metric');
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shouldCrash, setShouldCrash] = useState(false);

  useEffect(() => {
    if (!city) return;

    const controller = new AbortController();

    async function loadWeather() {
      setIsLoading(true);
      setError(null);

      try {
        const geoParams = new URLSearchParams({
          name: city,
          count: '1',
          language: 'ru',
          format: 'json',
        });
        const geoRes = await fetch(`${GEO_API_URL}?${geoParams}`, {
          signal: controller.signal,
        });
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
          throw new Error('Город не найден');
        }

        const { latitude, longitude, name } = geoData.results[0];
        const weatherParams = new URLSearchParams({
          latitude: String(latitude),
          longitude: String(longitude),
          current: 'temperature_2m,wind_speed_10m',
          ...(unit === 'imperial'
            ? {
                temperature_unit: 'fahrenheit',
                wind_speed_unit: 'mph',
                precipitation_unit: 'inch',
              }
            : {
                wind_speed_unit: 'ms',
              }),
        });

        const weatherRes = await fetch(`${WEATHER_API_URL}?${weatherParams}`, {
          signal: controller.signal,
        });
        const weatherData = await weatherRes.json();

        setWeather({ cityName: name, ...weatherData });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError((err as Error).message || 'Произошла ошибка');
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadWeather();
    return () => controller.abort();
  }, [city, unit]);

  const handleResetBoundary = () => {
    setShouldCrash(false);
    setWeather(null);
    setCity('');
    setError(null);
  };

  return (
    <main>
      {/* <h1>Weather Dashboard — start here</h1>
      <p>
        Open <code>TASK.md</code> for the requirements, then work through them with your AI
        assistant as a coach (see <code>CLAUDE.md</code>). Log every decision in{' '}
        <code>CHANGELOG.md</code>.
      </p> */}
      <button type="button" onClick={() => setShouldCrash(true)}>
        Симулировать ошибку рендера
      </button>

      <ErrorBoundary onReset={handleResetBoundary}>
        <CrashTest shouldCrash={shouldCrash} />
        <SearchForm unit={unit} onUnitChange={setUnit} onSearch={setCity} />
        <SearchResults weather={weather} unit={unit} isLoading={isLoading} error={error} />
      </ErrorBoundary>
    </main>
  );
}
