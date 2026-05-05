import { Component, Input } from '@angular/core';
import { WeatherIconComponent } from '../weather-icon/weather-icon.component';
import { KelvinTempPipe } from '../../pipes/kelvin-temp.pipe';

@Component({
  selector: 'app-forecast-card',
  standalone: true,
  imports: [WeatherIconComponent, KelvinTempPipe],
  template: `
    <div class="forecast-card">
      <div class="fc-header">
        <span class="fc-day">{{ label }}</span>
        <span class="fc-date">{{ date }}</span>
      </div>
      <div class="fc-icon">
        <app-weather-icon [condition]="condition" [size]="38"/>
      </div>
      <div class="fc-temps">
        <span class="fc-hi">{{ hiK | kelvinTemp:unit }}°</span>
        <span class="fc-lo">{{ loK | kelvinTemp:unit }}°</span>
      </div>
      <div class="fc-pop">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 3s-7 8-7 13a7 7 0 0 0 14 0c0-5-7-13-7-13z"/>
        </svg>
        {{ pop }}%
      </div>
    </div>
  `,
  styles: [`
    .forecast-card {
      background: #fff;
      border: 1px solid rgba(21,23,28,0.10);
      border-radius: 18px;
      padding: 18px 14px;
      color: #15171C;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .fc-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .fc-day  { font-size: 14px; font-weight: 600; letter-spacing: -0.01em; }
    .fc-date { font-size: 11px; color: rgba(21,23,28,0.56); font-family: 'JetBrains Mono', monospace; }
    .fc-icon { color: #15171C; }
    .fc-temps {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .fc-hi {
      font-size: 26px;
      font-weight: 600;
      font-family: 'Inter Tight', Inter, sans-serif;
      letter-spacing: -0.03em;
    }
    .fc-lo { font-size: 14px; color: rgba(21,23,28,0.56); font-family: 'JetBrains Mono', monospace; }
    .fc-pop {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: rgba(21,23,28,0.56);
      font-family: 'JetBrains Mono', monospace;
    }
  `],
})
export class ForecastCardComponent {
  @Input() label = '';
  @Input() date = '';
  @Input() condition = 'clear-day';
  @Input() hiK = 0;
  @Input() loK = 0;
  @Input() pop = 0;
  @Input() unit: 'C' | 'F' = 'C';
}
