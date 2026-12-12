import { Component, input } from '@angular/core';

/** Centered loading indicator. */
@Component({
  selector: 'app-loading-spinner',
  template: `
    <div class="loading-block" role="status">
      <div class="spinner-border text-purple mb-2" aria-hidden="true"></div>
      <div class="small fw-semibold">{{ message() }}</div>
    </div>
  `,
})
export class LoadingSpinnerComponent {
  readonly message = input('Loading...');
}
