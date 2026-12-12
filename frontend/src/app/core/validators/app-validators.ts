import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';
import { AppError } from '../models';

/** Reusable validators that mirror the backend's Bean Validation rules. */
export class AppValidators {
  static readonly CODE_PATTERN = /^[A-Za-z0-9-]+$/;
  static readonly PHONE_PATTERN = /^\+?[0-9]{10,15}$/;

  static phone(control: AbstractControl): ValidationErrors | null {
    const value = (control.value ?? '').toString().trim();
    if (!value) return null;
    return AppValidators.PHONE_PATTERN.test(value) ? null : { phone: true };
  }

  static code(control: AbstractControl): ValidationErrors | null {
    const value = (control.value ?? '').toString().trim();
    if (!value) return null;
    return AppValidators.CODE_PATTERN.test(value) ? null : { code: true };
  }

  static positive(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (value === null || value === undefined || value === '') return null;
    return Number(value) > 0 ? null : { positive: true };
  }

  static integer(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (value === null || value === undefined || value === '') return null;
    return Number.isInteger(Number(value)) ? null : { integer: true };
  }

  static maxDecimals(places: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (value === null || value === undefined || value === '') return null;
      const decimals = value.toString().split('.')[1];
      return !decimals || decimals.length <= places ? null : { maxDecimals: { places } };
    };
  }

  static notFuture(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    return control.value > todayIso() ? { futureDate: true } : null;
  }

  /** Group validator: start date must not be after end date. */
  static dateRange(startKey: string, endKey: string): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const start = group.get(startKey)?.value;
      const end = group.get(endKey)?.value;
      const endControl = group.get(endKey);
      if (!endControl) return null;
      const hasError = !!start && !!end && start > end;
      const errors = { ...(endControl.errors ?? {}) };
      if (hasError) {
        errors['dateRange'] = true;
      } else {
        delete errors['dateRange'];
      }
      endControl.setErrors(Object.keys(errors).length ? errors : null);
      return hasError ? { dateRange: true } : null;
    };
  }
}

export function todayIso(): string {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
}

/** Copies backend field errors onto the matching form controls. */
export function applyServerErrors(form: FormGroup, error: unknown): void {
  if (!(error instanceof AppError)) return;
  Object.entries(error.fieldErrors).forEach(([field, message]) => {
    const control = form.get(field);
    if (control) {
      control.setErrors({ ...(control.errors ?? {}), server: message });
      control.markAsTouched();
    }
  });
}

export function errorMessage(error: unknown): string {
  return error instanceof AppError ? error.message : 'An unexpected error occurred.';
}
