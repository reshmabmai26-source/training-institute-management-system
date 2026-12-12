import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';

/** Thin progress bar coloured by thresholds (used for attendance and seats). */
@Component({
  selector: 'app-meter',
  template: `
    <div class="d-flex align-items-center gap-2">
      <div class="meter flex-grow-1" [class]="'meter flex-grow-1 ' + tone()" [style.min-width.px]="minWidth()">
        <span [style.width.%]="clamped()"></span>
      </div>
      @if (showValue()) {
        <span class="small fw-bold" style="min-width: 48px; text-align: right">{{ value() | number: '1.0-2' }}{{ suffix() }}</span>
      }
    </div>
  `,
  imports: [DecimalPipe],
})
export class MeterComponent {
  readonly value = input.required<number>();
  readonly max = input(100);
  readonly mode = input<'attendance' | 'capacity'>('attendance');
  readonly showValue = input(true);
  readonly suffix = input('%');
  readonly minWidth = input(80);

  readonly clamped = computed(() => Math.max(0, Math.min(100, (this.value() / (this.max() || 1)) * 100)));
  readonly tone = computed(() => {
    const pct = this.clamped();
    if (this.mode() === 'capacity') {
      return pct >= 100 ? 'danger' : pct >= 80 ? 'warning' : '';
    }
    return pct >= 75 ? 'success' : pct >= 50 ? 'warning' : 'danger';
  });
}
