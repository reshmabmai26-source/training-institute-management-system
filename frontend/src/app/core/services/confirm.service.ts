import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  tone?: 'danger' | 'warning' | 'primary';
  icon?: string;
}

interface ConfirmState extends ConfirmOptions {
  resolve: (result: boolean) => void;
}

/** Shows the shared confirmation dialog and resolves with the user's choice. */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly state = signal<ConfirmState | null>(null);

  confirm(options: ConfirmOptions): Promise<boolean> {
    this.state()?.resolve(false);
    return new Promise<boolean>((resolve) => this.state.set({ ...options, resolve }));
  }

  close(result: boolean): void {
    const current = this.state();
    this.state.set(null);
    current?.resolve(result);
  }
}
