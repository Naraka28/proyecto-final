import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-spinner',
  standalone: true,
  template: `
    <svg
      [attr.width]="size"
      [attr.height]="size"
      viewBox="0 0 50 50"
      style="animation: wxspin 0.9s linear infinite"
    >
      <circle cx="25" cy="25" r="20" fill="none" [attr.stroke]="color" stroke-width="3" opacity="0.2"/>
      <path d="M25 5 a20 20 0 0 1 20 20" fill="none" [attr.stroke]="color" stroke-width="3" stroke-linecap="round"/>
    </svg>
  `,
})
export class SpinnerComponent {
  @Input() size = 48;
  @Input() color = 'currentColor';
}
