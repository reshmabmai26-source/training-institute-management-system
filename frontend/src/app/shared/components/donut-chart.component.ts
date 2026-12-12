import { Component, computed, input } from '@angular/core';

export interface ChartSegment {
  label: string;
  value: number;
  color: string;
}

/** Lightweight SVG donut chart with legend (no chart library needed). */
@Component({
  selector: 'app-donut-chart',
  template: `
    <div class="d-flex flex-wrap align-items-center gap-4">
      <svg viewBox="0 0 42 42" width="170" height="170" role="img" [attr.aria-label]="centerLabel() + ' chart'">
        <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#eef0f7" stroke-width="6"></circle>
        @for (arc of arcs(); track arc.label) {
          <circle cx="21" cy="21" r="15.915" fill="transparent" [attr.stroke]="arc.color" stroke-width="6"
                  [attr.stroke-dasharray]="arc.dash" [attr.stroke-dashoffset]="arc.offset">
            <title>{{ arc.label }}: {{ arc.value }}</title>
          </circle>
        }
        <text x="21" y="20.5" text-anchor="middle" font-size="7" font-weight="800" fill="#1d2040">{{ total() }}</text>
        <text x="21" y="26.5" text-anchor="middle" font-size="2.9" fill="#6b7091">{{ centerLabel() }}</text>
      </svg>
      <ul class="chart-legend flex-grow-1">
        @for (s of segments(); track s.label) {
          <li>
            <span class="swatch" [style.background]="s.color"></span>
            <span>{{ s.label }}</span>
            <span class="val">{{ s.value }}</span>
          </li>
        }
      </ul>
    </div>
  `,
})
export class DonutChartComponent {
  readonly segments = input.required<ChartSegment[]>();
  readonly centerLabel = input('Total');

  readonly total = computed(() => this.segments().reduce((sum, s) => sum + s.value, 0));
  readonly arcs = computed(() => {
    const total = this.total() || 1;
    let cumulative = 0;
    return this.segments().filter((s) => s.value > 0).map((s) => {
      const pct = (s.value / total) * 100;
      const arc = { ...s, dash: `${pct} ${100 - pct}`, offset: 25 - cumulative };
      cumulative += pct;
      return arc;
    });
  });
}
