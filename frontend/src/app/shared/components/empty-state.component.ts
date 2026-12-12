import { Component, input } from '@angular/core';

/** Friendly placeholder shown when a list has no records. */
@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty-state">
      <div class="empty-icon"><i class="bi" [class]="'bi ' + icon()"></i></div>
      <h6>{{ title() }}</h6>
      <p class="small mb-3">{{ message() }}</p>
      <ng-content />
    </div>
  `,
})
export class EmptyStateComponent {
  readonly icon = input('bi-inbox');
  readonly title = input('No records found');
  readonly message = input('Try adjusting your search or filters.');
}
