import { Component, input } from '@angular/core';

/** Badge for boolean active flags. */
@Component({
  selector: 'app-active-badge',
  template: `<span class="status-badge" [class.badge-success]="active()" [class.badge-muted]="!active()">{{ active() ? 'Active' : 'Inactive' }}</span>`,
})
export class ActiveBadgeComponent {
  readonly active = input.required<boolean>();
}
