export interface WeatherData {
  city: string;
  country: string;
  condition: string;
  tempK: number;
  feelsK: number;
  humidity: number;
  description: string;
  sunrise: string;
  sunset: string;
  wind: number;
  lat: number;
  lon: number;
  aqi: number;
  uv: number;
  forecast: ForecastDay[];
}

export interface ForecastDay {
  label: string;
  date: string;
  condition: string;
  hiK: number;
  loK: number;
  pop: number;
}

export interface GeoSuggestion {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
}

export interface WeatherError {
  message: string;
}

export interface WeatherState {
  status: 'idle' | 'loading' | 'success' | 'error';
  data: WeatherData | null;
  error: string | null;
}

// ── OWM raw response shapes ───────────────────────────────────────────────────

export interface OWMCurrentResponse {
  coord: { lat: number; lon: number };
  weather: Array<{ id: number; description: string }>;
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
    temp_min: number;
    temp_max: number;
  };
  wind: { speed: number };
  sys: { country: string; sunrise: number; sunset: number };
  name: string;
  dt: number;
}

export interface OWMForecastResponse {
  list: Array<{
    dt: number;
    main: { temp: number; temp_min: number; temp_max: number };
    weather: Array<{ id: number; description: string }>;
    pop: number;
  }>;
  city: { name: string; country: string };
}

export interface OWMAirPollutionResponse {
  list: Array<{ main: { aqi: number } }>;
}

export type GeocodingResponse = Array<{
  name: string;
  local_names?: Record<string, string>;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}>;
