import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface Breadcrumb {
  label: string;
  link?: string;
}

/** Page title with breadcrumbs and a slot for action buttons. */
@Component({
  selector: 'app-page-header',
  imports: [RouterLink],
  template: `
    <div class="page-header">
      <div>
        @if (breadcrumbs().length) {
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb">
              <li class="breadcrumb-item"><a routerLink="/dashboard"><i class="bi bi-house-door"></i></a></li>
              @for (crumb of breadcrumbs(); track crumb.label; let last = $last) {
                @if (crumb.link && !last) {
                  <li class="breadcrumb-item"><a [routerLink]="crumb.link">{{ crumb.label }}</a></li>
                } @else {
                  <li class="breadcrumb-item active" aria-current="page">{{ crumb.label }}</li>
                }
              }
            </ol>
          </nav>
        }
        <h1>{{ title() }}</h1>
        @if (subtitle()) {
          <p class="page-sub">{{ subtitle() }}</p>
        }
      </div>
      <div class="d-flex flex-wrap gap-2">
        <ng-content />
      </div>
    </div>
  `,
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly breadcrumbs = input<Breadcrumb[]>([]);
}
