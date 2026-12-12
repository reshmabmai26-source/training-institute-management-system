import { Component, HostListener, inject } from '@angular/core';
import { ConfirmService } from '../../core/services/confirm.service';

/** Global confirmation dialog driven by ConfirmService. */
@Component({
  selector: 'app-confirm-dialog',
  template: `
    @if (confirm.state(); as s) {
      <div class="dialog-backdrop" (click)="confirm.close(false)">
        <div class="dialog" role="alertdialog" aria-modal="true" [attr.aria-label]="s.title" (click)="$event.stopPropagation()">
          <div class="dialog-icon" [class]="'dialog-icon ' + (s.tone ?? 'primary')">
            <i class="bi" [class]="'bi ' + (s.icon ?? (s.tone === 'danger' ? 'bi-trash3' : 'bi-question-circle'))"></i>
          </div>
          <h5 class="mb-2">{{ s.title }}</h5>
          <p class="text-muted mb-4">{{ s.message }}</p>
          <div class="d-flex gap-2 justify-content-end">
            <button type="button" class="btn btn-light" (click)="confirm.close(false)">{{ s.cancelText ?? 'Cancel' }}</button>
            <button type="button" class="btn" [class.btn-danger]="s.tone === 'danger'" [class.btn-warning]="s.tone === 'warning'"
                    [class.btn-primary]="!s.tone || s.tone === 'primary'" (click)="confirm.close(true)">
              {{ s.confirmText ?? 'Confirm' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  readonly confirm = inject(ConfirmService);

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.confirm.state()) this.confirm.close(false);
  }
}
