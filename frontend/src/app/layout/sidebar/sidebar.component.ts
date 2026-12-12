import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { environment } from '../../../environments/environment';
import { LayoutService } from '../../core/services/layout.service';

interface NavItem {
  label: string;
  icon: string;
  link: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar" [class.open]="layout.sidebarOpen()" aria-label="Main navigation">
      <div class="sidebar-brand">
        <div class="brand-logo"><i class="bi bi-mortarboard-fill"></i></div>
        <div>
          <div class="brand-title">{{ institutionName }}</div>
          <div class="brand-sub">Course &amp; Batch Management</div>
        </div>
      </div>

      <div class="sidebar-section">Overview</div>
      <ul class="sidebar-nav">
        @for (item of overview; track item.link) {
          <li>
            <a class="nav-link" [routerLink]="item.link" routerLinkActive="active" (click)="layout.closeSidebar()">
              <i class="bi" [class]="'bi ' + item.icon"></i><span>{{ item.label }}</span>
            </a>
          </li>
        }
      </ul>

      <div class="sidebar-section">Catalogue &amp; People</div>
      <ul class="sidebar-nav">
        @for (item of catalogue; track item.link) {
          <li>
            <a class="nav-link" [routerLink]="item.link" routerLinkActive="active" (click)="layout.closeSidebar()">
              <i class="bi" [class]="'bi ' + item.icon"></i><span>{{ item.label }}</span>
            </a>
          </li>
        }
      </ul>

      <div class="sidebar-section">Operations</div>
      <ul class="sidebar-nav">
        @for (item of operations; track item.link) {
          <li>
            <a class="nav-link" [routerLink]="item.link" routerLinkActive="active" (click)="layout.closeSidebar()">
              <i class="bi" [class]="'bi ' + item.icon"></i><span>{{ item.label }}</span>
            </a>
          </li>
        }
      </ul>

      <div class="sidebar-footer">
        <div class="fw-semibold text-white-50">Institute Operations Portal</div>
        <div>Version 1.0.0</div>
      </div>
    </aside>
    <div class="sidebar-backdrop" [class.show]="layout.sidebarOpen()" (click)="layout.closeSidebar()"></div>
  `,
})
export class SidebarComponent {
  readonly layout = inject(LayoutService);
  readonly institutionName = environment.institutionName;

  readonly overview: NavItem[] = [{ label: 'Dashboard', icon: 'bi-grid-1x2-fill', link: '/dashboard' }];
  readonly catalogue: NavItem[] = [
    { label: 'Courses', icon: 'bi-journal-bookmark-fill', link: '/courses' },
    { label: 'Trainers', icon: 'bi-person-badge-fill', link: '/trainers' },
    { label: 'Students', icon: 'bi-people-fill', link: '/students' },
  ];
  readonly operations: NavItem[] = [
    { label: 'Batches', icon: 'bi-calendar3-week-fill', link: '/batches' },
    { label: 'Enrolments', icon: 'bi-person-check-fill', link: '/enrolments' },
    { label: 'Attendance', icon: 'bi-clipboard2-check-fill', link: '/attendance' },
  ];
}
