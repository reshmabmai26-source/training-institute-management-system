import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardSummary } from '../../core/models';
import { DashboardService } from '../../core/services/dashboard.service';
import { errorMessage } from '../../core/validators/app-validators';
import {
  BarChartComponent, ChartSegment, DonutChartComponent, EmptyStateComponent, ErrorAlertComponent,
  LoadingSpinnerComponent, MeterComponent, StatCardComponent, StatusBadgeComponent,
} from '../../shared/components';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';
import { environment } from '../../../environments/environment';

const ENROLMENT_COLORS: Record<string, string> = { ENROLLED: '#7c3aed', WAITLISTED: '#f59e0b', COMPLETED: '#4f46e5', WITHDRAWN: '#cbd5e1' };
const BATCH_COLORS: Record<string, string> = { SCHEDULED: '#0ea5e9', RUNNING: '#10b981', COMPLETED: '#7c3aed', CANCELLED: '#ef4444' };

@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink, DatePipe, StatCardComponent, DonutChartComponent, BarChartComponent, LoadingSpinnerComponent,
    ErrorAlertComponent, EmptyStateComponent, StatusBadgeComponent, MeterComponent, InitialsPipe,
  ],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  readonly institutionName = environment.institutionName;
  readonly summary = signal<DashboardSummary | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly enrolmentSegments = computed<ChartSegment[]>(() => this.toSegments(this.summary()?.enrolmentStatusCounts, ENROLMENT_COLORS));
  readonly batchSegments = computed<ChartSegment[]>(() => this.toSegments(this.summary()?.batchStatusCounts, BATCH_COLORS));

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.dashboardService.summary().subscribe({
      next: (s) => {
        this.summary.set(s);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  private toSegments(counts: Record<string, number> | undefined, colors: Record<string, string>): ChartSegment[] {
    if (!counts) return [];
    return Object.entries(counts).map(([key, value]) => ({
      label: key.charAt(0) + key.slice(1).toLowerCase(),
      value,
      color: colors[key] ?? '#94a3b8',
    }));
  }
}
