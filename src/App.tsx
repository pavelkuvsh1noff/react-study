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
import { SearchForm } from './components/SearchForm/SearchForm';
import { SearchResults } from './components/SearchResults/SearchResults';
import type { Units, SearchWeatherResult } from './types/weather';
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
  const [unit, setUnit] = useState<Units>('metric');
  const [city, setCity] = useState('');
  const [result, setResult] = useState<SearchWeatherResult | null>(null);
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
          current: 'temperature_2m,weather_code',
          ...(unit === 'imperial' ? { temperature_unit: 'fahrenheit' } : {}),
        });

        const weatherRes = await fetch(`${WEATHER_API_URL}?${weatherParams}`, {
          signal: controller.signal,
        });
        const weatherData = await weatherRes.json();

        setResult({
          name,
          latitude,
          longitude,
          units: unit,
          weather: {
            temp: weatherData.current.temperature_2m,
            code: weatherData.current.weather_code,
            fetchedAt: Date.now(),
          },
        });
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
    setResult(null);
    setCity('');
    setError(null);
  };

  return (
    <main>
      <button className="error__button" type="button" onClick={() => setShouldCrash(true)}>
        boundary error
      </button>

      <ErrorBoundary onReset={handleResetBoundary}>
        <CrashTest shouldCrash={shouldCrash} />
        <SearchForm unit={unit} onUnitChange={setUnit} onSearch={setCity} />
        <SearchResults result={result} isLoading={isLoading} error={error} />
      </ErrorBoundary>
    </main>
  );
}
