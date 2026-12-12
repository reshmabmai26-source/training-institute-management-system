import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { LayoutService } from '../../core/services/layout.service';

@Component({
  selector: 'app-header',
  imports: [DatePipe],
  template: `
    <header class="app-header">
      <button type="button" class="btn-icon d-lg-none" (click)="layout.toggleSidebar()" aria-label="Toggle navigation">
        <i class="bi bi-list fs-5"></i>
      </button>
      <div class="flex-grow-1 min-w-0">
        <p class="header-title text-truncate">{{ section() }}</p>
        <div class="header-sub d-none d-sm-block">Training Institute Course and Batch Management System</div>
      </div>
      <span class="header-chip d-none d-md-inline-flex"><i class="bi bi-calendar-event"></i>{{ today | date: 'EEE, d MMM y' }}</span>
      <div class="d-flex align-items-center gap-2">
        <div class="header-avatar" title="Institute Coordinator">IC</div>
        <div class="d-none d-xl-block lh-sm">
          <div class="fw-semibold small">Institute Coordinator</div>
          <div class="text-muted" style="font-size: .72rem">Administration</div>
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  readonly layout = inject(LayoutService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly today = new Date();
  readonly section = signal('Dashboard');

  constructor() {
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.section.set(this.resolveSection()));
    this.section.set(this.resolveSection());
  }

  private resolveSection(): string {
    let r = this.route.snapshot;
    let section = 'Dashboard';
    while (r) {
      if (r.data?.['section']) section = r.data['section'];
      r = r.firstChild!;
    }
    return section;
  }
}
