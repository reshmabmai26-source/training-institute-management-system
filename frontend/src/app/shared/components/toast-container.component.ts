import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

const ICONS = { success: 'bi-check-circle-fill', error: 'bi-x-octagon-fill', warning: 'bi-exclamation-triangle-fill', info: 'bi-info-circle-fill' };

/** Renders the toast notifications. */
@Component({
  selector: 'app-toast-container',
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (t of toastService.toasts(); track t.id) {
        <div class="app-toast" [class]="'app-toast ' + t.type" role="status">
          <i class="bi lead-icon fs-5" [class]="'bi lead-icon fs-5 ' + icons[t.type]"></i>
          <div class="flex-grow-1">
            <div class="toast-title">{{ t.title }}</div>
            @if (t.message) {
              <div class="toast-msg">{{ t.message }}</div>
            }
          </div>
          <button type="button" class="btn-close btn-sm" aria-label="Close" (click)="toastService.dismiss(t.id)"></button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
  readonly icons = ICONS;
}
