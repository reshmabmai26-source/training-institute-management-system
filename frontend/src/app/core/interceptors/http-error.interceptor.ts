import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiErrorBody, AppError } from '../models';

/**
 * Converts every failed HTTP call into an {@link AppError} carrying the
 * backend's message and field-level validation errors.
 */
export const httpErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 0) {
        return throwError(() => new AppError(0,
          `Cannot reach the server at ${environment.apiBaseUrl}. Please make sure the Spring Boot backend is running.`));
      }
      const body = err.error as ApiErrorBody | null;
      const message = body?.message ?? defaultMessage(err.status);
      return throwError(() => new AppError(err.status, message, body?.fieldErrors ?? {}));
    }),
  );

function defaultMessage(status: number): string {
  switch (status) {
    case 400: return 'The request contains invalid data.';
    case 404: return 'The requested record was not found.';
    case 409: return 'The operation conflicts with existing data.';
    default: return 'An unexpected server error occurred. Please try again.';
  }
}
