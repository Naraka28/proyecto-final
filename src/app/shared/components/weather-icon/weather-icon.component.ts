import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-weather-icon',
  standalone: true,
  template: `
    <svg
      [attr.width]="size"
      [attr.height]="size"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      [attr.stroke-width]="strokeWidth"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      @switch (condition) {
        @case ('clear-day') {
          <circle cx="24" cy="24" r="7"/>
          <line x1="24" y1="7"  x2="24" y2="12"/>
          <line x1="24" y1="36" x2="24" y2="41"/>
          <line x1="7"  y1="24" x2="12" y2="24"/>
          <line x1="36" y1="24" x2="41" y2="24"/>
          <line x1="11.5" y1="11.5" x2="15" y2="15"/>
          <line x1="33"   y1="33"   x2="36.5" y2="36.5"/>
          <line x1="36.5" y1="11.5" x2="33" y2="15"/>
          <line x1="15"   y1="33"   x2="11.5" y2="36.5"/>
        }
        @case ('clear-night') {
          <path d="M32 28a12 12 0 1 1-12-16 9 9 0 0 0 12 16z"/>
          <circle cx="36" cy="14" r="0.8" fill="currentColor" stroke="none"/>
          <circle cx="40" cy="20" r="0.6" fill="currentColor" stroke="none"/>
          <circle cx="14" cy="10" r="0.6" fill="currentColor" stroke="none"/>
        }
        @case ('partly-cloudy') {
          <circle cx="17" cy="17" r="5"/>
          <line x1="17" y1="9"  x2="17" y2="12"/>
          <line x1="17" y1="22" x2="17" y2="25"/>
          <line x1="9"  y1="17" x2="12" y2="17"/>
          <line x1="22" y1="17" x2="25" y2="17"/>
          <path d="M16 32h18a6 6 0 0 0 0-12 8 8 0 0 0-15-2"/>
        }
        @case ('rain') {
          <path d="M14 24h20a6 6 0 0 0 0-12 8 8 0 0 0-15.5-1A6 6 0 0 0 14 24z"/>
          <line x1="17" y1="30" x2="15" y2="38"/>
          <line x1="24" y1="30" x2="22" y2="38"/>
          <line x1="31" y1="30" x2="29" y2="38"/>
        }
        @case ('snow') {
          <path d="M14 22h20a6 6 0 0 0 0-12 8 8 0 0 0-15.5-1A6 6 0 0 0 14 22z"/>
          <line x1="17" y1="30" x2="17" y2="36"/>
          <line x1="14" y1="33" x2="20" y2="33"/>
          <line x1="24" y1="30" x2="24" y2="36"/>
          <line x1="21" y1="33" x2="27" y2="33"/>
          <line x1="31" y1="30" x2="31" y2="36"/>
          <line x1="28" y1="33" x2="34" y2="33"/>
        }
        @default {
          <circle cx="24" cy="24" r="8"/>
        }
      }
    </svg>
  `,
})
export class WeatherIconComponent {
  @Input() condition = 'clear-day';
  @Input() size = 48;
  @Input() strokeWidth = 1.5;
}
