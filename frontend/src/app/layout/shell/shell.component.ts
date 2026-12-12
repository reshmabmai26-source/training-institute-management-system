import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { ToastContainerComponent } from '../../shared/components/toast-container.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

/** Application frame: sidebar, header, routed content, toasts and dialogs. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, SidebarComponent, HeaderComponent, ToastContainerComponent, ConfirmDialogComponent],
  template: `
    <div class="app-shell">
      <app-sidebar />
      <div class="app-main">
        <app-header />
        <main class="app-content">
          <router-outlet />
        </main>
        <footer class="app-footer d-flex flex-wrap justify-content-between gap-2">
          <span>Training Institute Course and Batch Management System</span>
          <span>Spring Boot · Angular · MySQL</span>
        </footer>
      </div>
    </div>
    <app-toast-container />
    <app-confirm-dialog />
  `,
})
export class ShellComponent {}
