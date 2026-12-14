import { useEffect, useReducer, useState } from 'react';
import './App.css';
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';
import { SavedLocations } from './components/SavedLocations/SavedLocations';
import { SearchForm } from './components/SearchForm/SearchForm';
import { SearchResults } from './components/SearchResults/SearchResults';
import { savedLocationsReducer } from './reducers/savedLocationsReducer';
import type {
  SavedLocation,
  SearchWeatherResult,
  Units,
  WeatherData,
  WeatherInfo,
} from './types/weather';

const GEO_API_URL = `https://${['geocoding-api', 'open-meteo', 'com'].join('.')}/v1/search`;
const WEATHER_API_URL = `https://${['api', 'open-meteo', 'com'].join('.')}/v1/forecast`;

function CrashTest({ shouldCrash }: { shouldCrash: boolean }) {
  if (shouldCrash) throw new Error('Тестовая ошибка рендера для проверки ErrorBoundary!');
  return null;
}

async function fetchWeather(
  lat: number,
  lon: number,
  unit: Units,
  signal?: AbortSignal,
): Promise<WeatherInfo> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,weather_code',
    ...(unit === 'imperial' ? { temperature_unit: 'fahrenheit' } : {}),
  });

  const res = await fetch(`${WEATHER_API_URL}?${params}`, { signal });
  if (!res.ok) throw new Error('Ошибка при загрузке прогноза');

  const data = (await res.json()) as WeatherData;
  return {
    temp: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}

async function fetchWeatherByCity(
  cityName: string,
  unit: Units,
  signal: AbortSignal,
): Promise<SearchWeatherResult> {
  const geoParams = new URLSearchParams({
    name: cityName,
    count: '1',
    language: 'ru',
    format: 'json',
  });

  const geoRes = await fetch(`${GEO_API_URL}?${geoParams}`, { signal });
  if (!geoRes.ok) throw new Error('Ошибка при поиске города');

  const geoData = await geoRes.json();
  if (!geoData.results?.length) throw new Error('Город не найден');

  const { latitude, longitude, name } = geoData.results[0];
  const weather = await fetchWeather(latitude, longitude, unit, signal);

  return { name, latitude, longitude, units: unit, weather };
}

export function App() {
  const [unit, setUnit] = useState<Units>('metric');
  const [city, setCity] = useState('');
  const [result, setResult] = useState<SearchWeatherResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shouldCrash, setShouldCrash] = useState(false);
  const [savedList, dispatch] = useReducer(savedLocationsReducer, []);

  useEffect(() => {
    if (!city) return;
    const controller = new AbortController();

    async function loadWeather() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await fetchWeatherByCity(city, unit, controller.signal);
        setResult(data);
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

  const currentId = result ? `${result.latitude}_${result.longitude}` : '';
  const isSaved = savedList.some((item) => item.id === currentId);

  const handleSave = () => {
    if (!result) return;
    dispatch({
      type: 'SAVE',
      payload: { id: currentId, ...result, status: 'success' },
    });
  };

  const handleRefresh = async (item: SavedLocation) => {
    dispatch({ type: 'REFRESH_START', payload: { id: item.id } });
    try {
      const weather = await fetchWeather(item.latitude, item.longitude, item.units);
      dispatch({ type: 'REFRESH_SUCCESS', payload: { id: item.id, weather } });
    } catch (err) {
      dispatch({
        type: 'REFRESH_ERROR',
        payload: { id: item.id, error: (err as Error).message || 'Ошибка обновления' },
      });
    }
  };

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
        <SearchResults
          result={result}
          isLoading={isLoading}
          error={error}
          isSaved={isSaved}
          onSave={handleSave}
        />
        <SavedLocations
          items={savedList}
          onRefresh={handleRefresh}
          onRemove={(id) => dispatch({ type: 'REMOVE', payload: { id } })}
        />
      </ErrorBoundary>
    </main>
  );
}
