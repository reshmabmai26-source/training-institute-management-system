import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Dashboard statistic tile. */
@Component({
  selector: 'app-stat-card',
  imports: [RouterLink],
  template: `
    <a class="card stat-card card-hover d-block" [class]="'card stat-card card-hover d-block tone-' + tone()" [routerLink]="link()">
      <div class="d-flex justify-content-between align-items-start">
        <div class="stat-icon"><i class="bi" [class]="'bi ' + icon()"></i></div>
        <i class="bi bi-arrow-up-right text-muted small"></i>
      </div>
      <div class="stat-value">{{ value() }}</div>
      <div class="stat-label">{{ label() }}</div>
      @if (hint()) {
        <div class="stat-hint">{{ hint() }}</div>
      }
    </a>
  `,
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<number | string>();
  readonly icon = input('bi-bar-chart');
  readonly tone = input<'purple' | 'indigo' | 'navy' | 'green' | 'amber' | 'sky' | 'rose'>('purple');
  readonly hint = input('');
  readonly link = input<string | null>(null);
}
