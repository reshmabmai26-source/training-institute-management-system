import { Component, input, output } from '@angular/core';

/** Error message with an optional retry button. */
@Component({
  selector: 'app-error-alert',
  template: `
    <div class="alert alert-danger d-flex align-items-start gap-2 m-0" role="alert">
      <i class="bi bi-exclamation-octagon-fill fs-5"></i>
      <div class="flex-grow-1">
        <div class="fw-bold">{{ title() }}</div>
        <div class="small">{{ message() }}</div>
      </div>
      @if (retryable()) {
        <button type="button" class="btn btn-sm btn-light" (click)="retry.emit()">
          <i class="bi bi-arrow-clockwise"></i> Retry
        </button>
      }
    </div>
  `,
})
export class ErrorAlertComponent {
  readonly title = input('Something went wrong');
  readonly message = input.required<string>();
  readonly retryable = input(true);
  readonly retry = output<void>();
}
