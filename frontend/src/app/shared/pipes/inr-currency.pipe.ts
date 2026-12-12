import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../../environments/environment';

/** Formats a fee using the currency configured in the environment. */
@Pipe({ name: 'fee' })
export class FeePipe implements PipeTransform {
  private readonly formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: environment.currencyCode,
    maximumFractionDigits: 2,
  });

  transform(value: number | null | undefined): string {
    return value === null || value === undefined ? '-' : this.formatter.format(value);
  }
}
