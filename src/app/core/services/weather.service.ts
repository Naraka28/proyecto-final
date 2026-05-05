import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, forkJoin, of, throwError } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  WeatherData,
  ForecastDay,
  WeatherError,
  OWMCurrentResponse,
  OWMForecastResponse,
  OWMAirPollutionResponse,
} from '../../shared/models/weather.models';

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private readonly http = inject(HttpClient);
  private readonly key = environment.openWeatherApiKey;
  private readonly owm = 'https://api.openweathermap.org/data/2.5';

  search(city: string): Observable<WeatherData> {
    return this.fetchCurrent(city).pipe(
      switchMap(current =>
        forkJoin({
          forecast: this.fetchForecast(city),
          aqi: this.fetchAqi(current.lat, current.lon),
          uv: this.fetchUv(current.lat, current.lon),
        }).pipe(
          map(({ forecast, aqi, uv }) => ({ ...current, forecast, aqi, uv }))
        )
      ),
      catchError(this.handleError)
    );
  }

  private fetchCurrent(city: string): Observable<Omit<WeatherData, 'forecast' | 'aqi' | 'uv'>> {
    const url = `${this.owm}/weather?q=${encodeURIComponent(city)}&appid=${this.key}`;
    return this.http.get<OWMCurrentResponse>(url).pipe(
      map(r => ({
        city: r.name,
        country: r.sys.country,
        condition: this.mapCondition(r.weather[0].id, r.dt, r.sys.sunrise, r.sys.sunset),
        tempK: r.main.temp,
        feelsK: r.main.feels_like,
        humidity: r.main.humidity,
        description: this.capitalize(r.weather[0].description),
        sunrise: this.fmtTime(r.sys.sunrise),
        sunset: this.fmtTime(r.sys.sunset),
        wind: Math.round(r.wind.speed),
        lat: r.coord.lat,
        lon: r.coord.lon,
      }))
      // no catchError here — let errors propagate to search()'s single handler
    );
  }

  private fetchForecast(city: string): Observable<ForecastDay[]> {
    const url = `${this.owm}/forecast?q=${encodeURIComponent(city)}&appid=${this.key}`;
    return this.http.get<OWMForecastResponse>(url).pipe(
      map(r => this.groupForecast(r.list))
      // no catchError here — let errors propagate to search()'s single handler
    );
  }

  private fetchAqi(lat: number, lon: number): Observable<number> {
    const url = `${this.owm}/air_pollution?lat=${lat}&lon=${lon}&appid=${this.key}`;
    return this.http.get<OWMAirPollutionResponse>(url).pipe(
      map(r => r.list[0]?.main.aqi ?? 0),
      catchError(() => of(0))
    );
  }

  private fetchUv(lat: number, lon: number): Observable<number> {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=uv_index&timezone=auto`;
    return this.http.get<{ current: { uv_index: number } }>(url).pipe(
      map(r => Math.round(r.current?.uv_index ?? 0)),
      catchError(() => of(0))
    );
  }

  private mapCondition(id: number, dt: number, sunrise: number, sunset: number): string {
    if (id === 800) return dt >= sunrise && dt <= sunset ? 'clear-day' : 'clear-night';
    if (id >= 801 && id <= 804) return 'partly-cloudy';
    if (id >= 200 && id <= 531) return 'rain';
    if (id >= 600 && id <= 622) return 'snow';
    return 'partly-cloudy';
  }

  private groupForecast(list: OWMForecastResponse['list']): ForecastDay[] {
    const byDate = new Map<string, OWMForecastResponse['list']>();
    for (const item of list) {
      const key = new Date(item.dt * 1000).toLocaleDateString('es-MX');
      if (!byDate.has(key)) byDate.set(key, []);
      byDate.get(key)!.push(item);
    }
    return Array.from(byDate.entries()).slice(0, 5).map(([, items], i) => {
      const hiK = Math.max(...items.map(x => x.main.temp_max));
      const loK = Math.min(...items.map(x => x.main.temp_min));
      const rep =
        items.find(x => new Date(x.dt * 1000).getHours() === 12) ??
        items[Math.floor(items.length / 2)];
      const pop = Math.round(Math.max(...items.map(x => x.pop)) * 100);
      const dayDate = new Date(rep.dt * 1000);
      const label =
        i === 0
          ? 'Hoy'
          : dayDate.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', '');
      const date = dayDate.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
      return {
        label,
        date,
        condition: this.mapCondition(rep.weather[0].id, rep.dt, 6 * 3600, 20 * 3600),
        hiK,
        loK,
        pop,
      };
    });
  }

  private fmtTime(ts: number): string {
    return new Date(ts * 1000).toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private capitalize(s: string): string {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  private readonly handleError = (err: HttpErrorResponse): Observable<never> => {
    let message: string;
    if (err.status === 0) {
      message = 'Sin conexión — Verifica tu conexión a internet';
    } else if (err.status === 404) {
      message = 'Ciudad no encontrada — Revisa la ortografía o prueba con otra ciudad';
    } else if (err.status === 429) {
      message = 'Demasiadas peticiones — Intenta en unos segundos';
    } else if (err.status === 401) {
      message = 'API key inválida';
    } else {
      message = `Error inesperado (${err.status})`;
    }
    return throwError(() => ({ message } as WeatherError));
  };
}
