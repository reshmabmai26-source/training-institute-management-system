import { Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/** Shows the first validation message of a form control once it is touched. */
@Component({
  selector: 'app-field-error',
  template: `
    @if (message(); as msg) {
      <div class="field-error"><i class="bi bi-exclamation-circle"></i>{{ msg }}</div>
    }
  `,
})
export class FieldErrorComponent {
  readonly control = input.required<AbstractControl | null>();
  readonly label = input('This field');

  message(): string | null {
    const c = this.control();
    if (!c || !c.errors || !(c.touched || c.dirty)) return null;
    const e = c.errors;
    const label = this.label();
    if (e['server']) return e['server'];
    if (e['required']) return `${label} is required.`;
    if (e['email']) return 'Enter a valid email address.';
    if (e['phone']) return 'Phone must contain 10 to 15 digits, optionally starting with +.';
    if (e['code']) return 'Use only letters, digits and hyphens.';
    if (e['minlength']) return `${label} must be at least ${e['minlength'].requiredLength} characters.`;
    if (e['maxlength']) return `${label} must be at most ${e['maxlength'].requiredLength} characters.`;
    if (e['positive']) return `${label} must be greater than zero.`;
    if (e['integer']) return `${label} must be a whole number.`;
    if (e['min']) return `${label} must be at least ${e['min'].min}.`;
    if (e['max']) return `${label} must be at most ${e['max'].max}.`;
    if (e['maxDecimals']) return `${label} can have at most ${e['maxDecimals'].places} decimal places.`;
    if (e['futureDate']) return `${label} cannot be in the future.`;
    if (e['dateRange']) return 'End date must be on or after the start date.';
    return `${label} is invalid.`;
  }
}
