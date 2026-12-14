export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherData {
  current: {
    time: string;
    temperature_2m: number;
    weather_code: number;
  };
  current_units: {
    temperature_2m: string;
    weather_code: string;
  };
}

export interface WeatherInfo {
  temp: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherInfo;
  status: Status;
  error?: string;
}

export interface SearchWeatherResult {
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather: WeatherInfo;
}
