import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-metric-tile',
  standalone: true,
  template: `
    <div class="metric-tile">
      <div class="metric-header">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          @switch (kind) {
            @case ('sunrise') {
              <path d="M5 18h14"/><path d="M8 18a4 4 0 0 1 8 0"/>
              <line x1="12" y1="4" x2="12" y2="9"/>
              <line x1="6" y1="10" x2="7.5" y2="11.5"/>
              <line x1="18" y1="10" x2="16.5" y2="11.5"/>
            }
            @case ('sunset') {
              <path d="M5 18h14"/><path d="M8 18a4 4 0 0 1 8 0"/>
              <line x1="12" y1="9" x2="12" y2="4"/>
              <line x1="9" y1="6" x2="12" y2="9"/>
              <line x1="15" y1="6" x2="12" y2="9"/>
            }
            @case ('uv') {
              <circle cx="12" cy="12" r="4"/>
              <line x1="12" y1="3" x2="12" y2="5"/>
              <line x1="12" y1="19" x2="12" y2="21"/>
              <line x1="3" y1="12" x2="5" y2="12"/>
              <line x1="19" y1="12" x2="21" y2="12"/>
            }
            @case ('aqi') {
              <path d="M5 12c0-3 3-5 7-5s7 2 7 5"/>
              <path d="M5 12c0 3 3 5 7 5s7-2 7-5"/>
              <line x1="12" y1="3" x2="12" y2="21"/>
            }
          }
        </svg>
        <span class="metric-label">{{ label }}</span>
      </div>
      <div class="metric-value">{{ value }}</div>
      @if (sub) {
        <div class="metric-sub">{{ sub }}</div>
      }
    </div>
  `,
  styles: [`
    .metric-tile {
      background: #fff;
      border: 1px solid rgba(21,23,28,0.10);
      border-radius: 18px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-height: 88px;
    }
    .metric-header {
      display: flex;
      align-items: center;
      gap: 8px;
      color: rgba(21,23,28,0.56);
    }
    .metric-label {
      font-size: 11px;
      letter-spacing: 0.10em;
      text-transform: uppercase;
      font-family: 'JetBrains Mono', monospace;
    }
    .metric-value {
      font-size: 22px;
      font-weight: 600;
      font-family: 'Inter Tight', Inter, sans-serif;
      letter-spacing: -0.02em;
      line-height: 1;
      color: #15171C;
    }
    .metric-sub {
      font-size: 12px;
      color: rgba(21,23,28,0.56);
      font-family: 'JetBrains Mono', monospace;
    }
  `],
})
export class MetricTileComponent {
  @Input() kind: 'sunrise' | 'sunset' | 'uv' | 'aqi' = 'uv';
  @Input() label = '';
  @Input() value: string | number = '';
  @Input() sub = '';
}
