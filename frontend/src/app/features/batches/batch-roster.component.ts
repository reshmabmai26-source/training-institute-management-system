import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { BatchSummary, Enrolment } from '../../core/models';
import { BatchService } from '../../core/services/batch.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { EnrolmentService } from '../../core/services/enrolment.service';
import { ToastService } from '../../core/services/toast.service';
import { errorMessage } from '../../core/validators/app-validators';
import {
  EmptyStateComponent, ErrorAlertComponent, LoadingSpinnerComponent, MeterComponent, PageHeaderComponent, StatusBadgeComponent,
} from '../../shared/components';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';

/** Batch detail page: batch information, capacity summary and student roster. */
@Component({
  selector: 'app-batch-roster',
  imports: [RouterLink, DatePipe, DecimalPipe, PageHeaderComponent, LoadingSpinnerComponent, ErrorAlertComponent, StatusBadgeComponent,
    EmptyStateComponent, MeterComponent, InitialsPipe],
  templateUrl: './batch-roster.component.html',
})
export class BatchRosterComponent implements OnInit {
  private readonly batchService = inject(BatchService);
  private readonly enrolmentService = inject(EnrolmentService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();
  readonly summary = signal<BatchSummary | null>(null);
  readonly roster = signal<Enrolment[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly showWithdrawn = signal(false);

  readonly visibleRoster = computed(() =>
    this.showWithdrawn() ? this.roster() : this.roster().filter((e) => e.status !== 'WITHDRAWN'));

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    const id = Number(this.id());
    forkJoin({ summary: this.batchService.summary(id), roster: this.batchService.roster(id) }).subscribe({
      next: ({ summary, roster }) => {
        this.summary.set(summary);
        this.roster.set(roster);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  async withdraw(e: Enrolment): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Withdraw enrolment?',
      message: `${e.studentName} will be withdrawn from ${e.batchCode}. Their seat becomes available to other students.`,
      confirmText: 'Withdraw',
      tone: 'warning',
      icon: 'bi-person-dash',
    });
    if (!ok) return;
    this.enrolmentService.withdraw(e.enrolmentId).subscribe({
      next: () => {
        this.toast.success('Enrolment withdrawn', e.studentName);
        this.load();
      },
      error: (err) => this.toast.error('Not withdrawn', errorMessage(err)),
    });
  }

  async cancelBatch(): Promise<void> {
    const s = this.summary();
    if (!s) return;
    const ok = await this.confirm.confirm({
      title: 'Cancel batch?',
      message: `${s.batch.batchCode} will stop accepting enrolments. Existing records are kept.`,
      confirmText: 'Cancel batch',
      cancelText: 'Keep batch',
      tone: 'warning',
      icon: 'bi-calendar-x',
    });
    if (!ok) return;
    this.batchService.cancel(s.batch.batchId).subscribe({
      next: () => {
        this.toast.success('Batch cancelled', s.batch.batchCode);
        this.load();
      },
      error: (err) => this.toast.error('Batch not cancelled', errorMessage(err)),
    });
  }

  async remove(): Promise<void> {
    const s = this.summary();
    if (!s) return;
    const ok = await this.confirm.confirm({
      title: 'Delete batch?', message: `${s.batch.batchCode} will be permanently deleted.`, confirmText: 'Delete', tone: 'danger',
    });
    if (!ok) return;
    this.batchService.delete(s.batch.batchId).subscribe({
      next: () => {
        this.toast.success('Batch deleted', s.batch.batchCode);
        this.router.navigate(['/batches']);
      },
      error: (err) => this.toast.error('Batch not deleted', errorMessage(err)),
    });
  }
}
