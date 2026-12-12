import { Component, computed, input } from '@angular/core';
import { ChartSegment } from './donut-chart.component';

/** Horizontal bar chart built with CSS. */
@Component({
  selector: 'app-bar-chart',
  template: `
    @for (item of items(); track item.label) {
      <div class="bar-row">
        <span class="fw-semibold text-truncate">{{ item.label }}</span>
        <div class="bar-track"><div class="bar-fill" [style.width.%]="percent(item.value)" [style.background]="item.color"></div></div>
        <span class="text-end fw-bold">{{ item.value }}</span>
      </div>
    }
  `,
})
export class BarChartComponent {
  readonly items = input.required<ChartSegment[]>();
  private readonly max = computed(() => Math.max(1, ...this.items().map((i) => i.value)));

  percent(value: number): number {
    return (value / this.max()) * 100;
  }
}
