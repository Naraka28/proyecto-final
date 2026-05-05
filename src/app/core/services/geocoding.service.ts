import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { GeoSuggestion, GeocodingResponse } from '../../shared/models/weather.models';

@Injectable({ providedIn: 'root' })
export class GeocodingService {
  private readonly http = inject(HttpClient);
  private readonly key = environment.openWeatherApiKey;

  getSuggestions(query: string): Observable<GeoSuggestion[]> {
    const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${this.key}`;
    return this.http.get<GeocodingResponse>(url).pipe(
      map(r =>
        r.map(item => ({
          name: item.name,
          country: item.country,
          state: item.state,
          lat: item.lat,
          lon: item.lon,
        }))
      ),
      catchError(() => of([]))
    );
  }
}
