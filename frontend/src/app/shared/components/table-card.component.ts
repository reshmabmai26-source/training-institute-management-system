import { Component, input, output } from '@angular/core';
import { EmptyStateComponent } from './empty-state.component';
import { ErrorAlertComponent } from './error-alert.component';
import { LoadingSpinnerComponent } from './loading-spinner.component';

/**
 * Reusable table container: toolbar slot, loading, error and empty states,
 * the projected table and a footer slot for pagination.
 */
@Component({
  selector: 'app-table-card',
  imports: [LoadingSpinnerComponent, ErrorAlertComponent, EmptyStateComponent],
  template: `
    <div class="card table-card">
      <ng-content select="[toolbar]" />
      @if (loading()) {
        <app-loading-spinner [message]="loadingMessage()" />
      } @else if (error()) {
        <div class="p-3"><app-error-alert [message]="error()!" (retry)="retry.emit()" /></div>
      } @else if (empty()) {
        <app-empty-state [icon]="emptyIcon()" [title]="emptyTitle()" [message]="emptyMessage()">
          <ng-content select="[empty-action]" />
        </app-empty-state>
      } @else {
        <div class="table-responsive">
          <ng-content />
        </div>
        <ng-content select="[footer]" />
      }
    </div>
  `,
})
export class TableCardComponent {
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly empty = input(false);
  readonly loadingMessage = input('Loading records...');
  readonly emptyIcon = input('bi-inbox');
  readonly emptyTitle = input('No records found');
  readonly emptyMessage = input('Try adjusting your search or filters.');
  readonly retry = output<void>();
}
