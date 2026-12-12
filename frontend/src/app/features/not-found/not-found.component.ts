import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="not-found">
      <div class="code">404</div>
      <h4>Page not found</h4>
      <p class="text-muted">The page you are looking for does not exist.</p>
      <a routerLink="/dashboard" class="btn btn-primary"><i class="bi bi-house-door"></i> Back to dashboard</a>
    </div>
  `,
})
export class NotFoundComponent {}
