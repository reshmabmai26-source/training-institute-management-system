import { Injectable, signal } from '@angular/core';

/** Holds UI layout state such as the mobile sidebar visibility. */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  readonly sidebarOpen = signal(false);

  toggleSidebar(): void { this.sidebarOpen.update((v) => !v); }
  closeSidebar(): void { this.sidebarOpen.set(false); }
}
