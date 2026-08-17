import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'fcfa', standalone: true })
export class FcfaPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined) return '0 FCFA';
    try {
      return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
    } catch {
      return '0 FCFA';
    }
  }
}
