import { Component, computed, input } from '@angular/core';
import { StatusLabelPipe } from '../pipes/status-label.pipe';

const TONES: Record<string, string> = {
  ACTIVE: 'badge-success', INACTIVE: 'badge-muted', GRADUATED: 'badge-purple', SUSPENDED: 'badge-danger',
  SCHEDULED: 'badge-info', RUNNING: 'badge-success', COMPLETED: 'badge-purple', CANCELLED: 'badge-danger',
  ENROLLED: 'badge-success', WAITLISTED: 'badge-warning', WITHDRAWN: 'badge-muted',
  ONLINE: 'badge-info', OFFLINE: 'badge-navy', HYBRID: 'badge-purple',
};

/** Coloured pill for any status or mode value. */
@Component({
  selector: 'app-status-badge',
  imports: [StatusLabelPipe],
  template: `<span class="status-badge" [class]="'status-badge ' + tone()">{{ label() ?? (status() | statusLabel) }}</span>`,
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();
  readonly label = input<string | null>(null);
  readonly tone = computed(() => TONES[this.status()] ?? 'badge-muted');
}
