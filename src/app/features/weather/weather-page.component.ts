import { Component, DestroyRef, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BehaviorSubject, EMPTY, Subject, of } from 'rxjs';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  filter,
  startWith,
  switchMap,
} from 'rxjs/operators';

import { WeatherService } from '../../core/services/weather.service';
import { GeocodingService } from '../../core/services/geocoding.service';
import { WeatherState, WeatherError, GeoSuggestion } from '../../shared/models/weather.models';
import { KelvinTempPipe } from '../../shared/pipes/kelvin-temp.pipe';
import { WeatherIconComponent } from '../../shared/components/weather-icon/weather-icon.component';
import { SpinnerComponent } from '../../shared/components/spinner/spinner.component';
import { ForecastCardComponent } from '../../shared/components/forecast-card/forecast-card.component';
import { MetricTileComponent } from '../../shared/components/metric-tile/metric-tile.component';

@Component({
  selector: 'app-weather-page',
  standalone: true,
  imports: [
    AsyncPipe,
    KelvinTempPipe,
    WeatherIconComponent,
    SpinnerComponent,
    ForecastCardComponent,
    MetricTileComponent,
  ],
  templateUrl: './weather-page.component.html',
  styleUrl: './weather-page.component.css',
})
export class WeatherPageComponent {
  private readonly weatherService = inject(WeatherService);
  private readonly geoService = inject(GeocodingService);
  private readonly destroyRef = inject(DestroyRef);

  // ─── App state ────────────────────────────────────────────────────────────
  private readonly stateSubject = new BehaviorSubject<WeatherState>({
    status: 'idle',
    data: null,
    error: null,
  });
  readonly state$ = this.stateSubject.asObservable();

  // ─── Autocomplete ─────────────────────────────────────────────────────────
  private readonly autoInput$ = new Subject<string>();
  readonly suggestions$ = this.autoInput$.pipe(
    debounceTime(400),
    distinctUntilChanged(),
    filter(q => q.length >= 2),
    switchMap(q => this.geoService.getSuggestions(q).pipe(catchError(() => of([])))),
    startWith([] as GeoSuggestion[])
  );

  // ─── Search trigger (switchMap cancels previous in-flight request) ────────
  private readonly citySearch$ = new Subject<string>();

  // ─── UI state ─────────────────────────────────────────────────────────────
  searchQuery = '';
  unit: 'C' | 'F' = 'C';
  recentSearches: string[] = JSON.parse(localStorage.getItem('recent_searches') ?? '[]');
  activeCity = '';
  showSuggestions = false;

  constructor() {
    this.citySearch$
      .pipe(
        switchMap(city => {
          this.stateSubject.next({ status: 'loading', data: null, error: null });
          this.showSuggestions = false;
          return this.weatherService.search(city).pipe(
            catchError((err: WeatherError) => {
              this.stateSubject.next({ status: 'error', data: null, error: err.message });
              return EMPTY;
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(data => {
        this.stateSubject.next({ status: 'success', data, error: null });
        this.saveToRecent(this.activeCity);
      });
  }

  // ─── Actions ──────────────────────────────────────────────────────────────
  onSearchInput(event: Event): void {
    const q = (event.target as HTMLInputElement).value;
    this.searchQuery = q;
    this.showSuggestions = q.length >= 2;
    this.autoInput$.next(q);
  }

  onSearchKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && this.searchQuery.trim()) {
      this.triggerSearch(this.searchQuery.trim());
    }
    if (event.key === 'Escape') {
      this.showSuggestions = false;
    }
  }

  selectSuggestion(s: GeoSuggestion): void {
    this.searchQuery = s.name;
    this.triggerSearch(s.name);
  }

  triggerSearch(city: string): void {
    this.activeCity = city;
    this.citySearch$.next(city);
  }

  toggleUnit(): void {
    this.unit = this.unit === 'C' ? 'F' : 'C';
  }

  // ─── Style helpers ────────────────────────────────────────────────────────
  conditionGradient(condition: string): string {
    const map: Record<string, string> = {
      'clear-day': 'linear-gradient(155deg, #FFB347 0%, #FF6B6B 50%, #C9356C 100%)',
      'partly-cloudy': 'linear-gradient(155deg, #7BA7E1 0%, #A78BC9 50%, #E8A0BF 100%)',
      rain: 'linear-gradient(155deg, #3A6FB5 0%, #2A5298 50%, #1E3A5F 100%)',
      snow: 'linear-gradient(155deg, #7AA8D6 0%, #A8C5E6 50%, #C4D4E8 100%)',
      'clear-night': 'linear-gradient(155deg, #7B4FA1 0%, #3D2C8D 50%, #1A1B4B 100%)',
    };
    return map[condition] ?? map['clear-day'];
  }

  gradientTextStyle(condition: string): Record<string, string> {
    return {
      'background-image': this.conditionGradient(condition),
      '-webkit-background-clip': 'text',
      'background-clip': 'text',
      '-webkit-text-fill-color': 'transparent',
      color: 'transparent',
      display: 'inline-block',
    };
  }

  accentColor(condition: string): string {
    const map: Record<string, string> = {
      'clear-day': '#E84A6F',
      'partly-cloudy': '#9B7BC4',
      rain: '#2A5298',
      snow: '#7AA8D6',
      'clear-night': '#5A3FA8',
    };
    return map[condition] ?? '#E84A6F';
  }

  aqiLabel(aqi: number): string {
    return ['', 'Buena', 'Aceptable', 'Moderada', 'Mala', 'Muy mala'][aqi] ?? 'N/A';
  }

  uvLabel(uv: number): string {
    if (uv <= 2) return 'Bajo';
    if (uv <= 5) return 'Moderado';
    if (uv <= 7) return 'Alto';
    if (uv <= 10) return 'Muy alto';
    return 'Extremo';
  }

  // ─── Private ──────────────────────────────────────────────────────────────
  private saveToRecent(city: string): void {
    const recent = [city, ...this.recentSearches.filter(c => c !== city)].slice(0, 5);
    this.recentSearches = recent;
    localStorage.setItem('recent_searches', JSON.stringify(recent));
  }
}
