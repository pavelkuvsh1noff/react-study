export interface WeatherData {
  cityName: string;
  current: {
    time: string;
    temperature_2m: number;
    wind_speed_10m: number;
  };
  current_units: {
    temperature_2m: string;
    wind_speed_10m: string;
  };
}
