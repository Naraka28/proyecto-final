import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'kelvinTemp', standalone: true })
export class KelvinTempPipe implements PipeTransform {
  transform(kelvin: number, unit: 'C' | 'F' = 'C'): number {
    if (unit === 'F') return Math.round((kelvin - 273.15) * 9 / 5 + 32);
    return Math.round(kelvin - 273.15);
  }
}
