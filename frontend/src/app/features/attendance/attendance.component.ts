import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormArray, FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Batch, Enrolment } from '../../core/models';
import { BatchService } from '../../core/services/batch.service';
import { EnrolmentService } from '../../core/services/enrolment.service';
import { ToastService } from '../../core/services/toast.service';
import { AppValidators, errorMessage } from '../../core/validators/app-validators';
import {
  EmptyStateComponent, ErrorAlertComponent, FieldErrorComponent, LoadingSpinnerComponent, MeterComponent, PageHeaderComponent,
  StatusBadgeComponent,
} from '../../shared/components';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';

/** Attendance overview and update screen, backed by Enrolment.attendancePercentage. */
@Component({
  selector: 'app-attendance',
  imports: [FormsModule, ReactiveFormsModule, RouterLink, DatePipe, DecimalPipe, PageHeaderComponent, LoadingSpinnerComponent,
    ErrorAlertComponent, EmptyStateComponent, StatusBadgeComponent, MeterComponent, FieldErrorComponent, InitialsPipe],
  templateUrl: './attendance.component.html',
})
export class AttendanceComponent implements OnInit {
  private readonly batchService = inject(BatchService);
  private readonly enrolmentService = inject(EnrolmentService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  /** Optional query parameter selecting the batch. */
  readonly batchId = input<string>();

  readonly batches = signal<Batch[]>([]);
  readonly records = signal<Enrolment[]>([]);
  readonly loadingBatches = signal(true);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly savingRow = signal<number | null>(null);
  readonly error = signal<string | null>(null);
  readonly controls = new FormArray<FormControl<number | null>>([]);
  selectedBatchId: number | null = null;

  readonly selectedBatch = computed(() => this.batches().find((b) => b.batchId === this.selectedId()) ?? null);
  private readonly selectedId = signal<number | null>(null);

  readonly stats = computed(() => {
    const list = this.records();
    const values = list.map((r) => Number(r.attendancePercentage));
    const avg = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
    return {
      count: list.length,
      average: avg,
      good: values.filter((v) => v >= 75).length,
      atRisk: values.filter((v) => v < 75).length,
    };
  });

  ngOnInit(): void {
    this.batchService.all().subscribe({
      next: (batches) => {
        this.batches.set(batches);
        this.loadingBatches.set(false);
        const fromQuery = Number(this.batchId());
        const initial = batches.find((b) => b.batchId === fromQuery)
          ?? batches.find((b) => b.status === 'RUNNING')
          ?? batches[0];
        if (initial) {
          this.selectedBatchId = initial.batchId;
          this.onBatchChange();
        }
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.loadingBatches.set(false);
      },
    });
  }

  onBatchChange(): void {
    this.selectedId.set(this.selectedBatchId);
    this.router.navigate([], { queryParams: { batchId: this.selectedBatchId }, replaceUrl: true });
    this.loadRecords();
  }

  loadRecords(): void {
    if (!this.selectedBatchId) return;
    this.loading.set(true);
    this.error.set(null);
    this.batchService.attendance(this.selectedBatchId).subscribe({
      next: (records) => {
        this.setRecords(records);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  control(i: number): FormControl<number | null> {
    return this.controls.at(i);
  }

  saveRow(i: number): void {
    const ctrl = this.control(i);
    const record = this.records()[i];
    if (ctrl.invalid) {
      ctrl.markAsTouched();
      return;
    }
    this.savingRow.set(record.enrolmentId);
    this.enrolmentService.updateAttendance(record.enrolmentId, Number(ctrl.value)).subscribe({
      next: (updated) => {
        this.records.update((list) => list.map((r) => (r.enrolmentId === updated.enrolmentId ? updated : r)));
        ctrl.markAsPristine();
        this.savingRow.set(null);
        this.toast.success('Attendance saved', `${updated.studentName}: ${updated.attendancePercentage}%`);
      },
      error: (err) => {
        this.savingRow.set(null);
        this.toast.error('Attendance not saved', errorMessage(err));
      },
    });
  }

  saveAll(): void {
    if (!this.selectedBatchId) return;
    if (this.controls.invalid) {
      this.controls.markAllAsTouched();
      this.toast.warning('Please fix invalid values', 'Attendance must be between 0 and 100.');
      return;
    }
    const entries = this.records()
      .map((r, i) => ({ enrolmentId: r.enrolmentId, attendancePercentage: Number(this.control(i).value), dirty: this.control(i).dirty }))
      .filter((e) => e.dirty)
      .map(({ enrolmentId, attendancePercentage }) => ({ enrolmentId, attendancePercentage }));
    if (entries.length === 0) {
      this.toast.info('No changes to save');
      return;
    }
    this.saving.set(true);
    this.batchService.updateAttendance(this.selectedBatchId, entries).subscribe({
      next: (records) => {
        this.setRecords(records);
        this.saving.set(false);
        this.toast.success('Attendance updated', `${entries.length} record(s) saved.`);
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error('Attendance not saved', errorMessage(err));
      },
    });
  }

  resetChanges(): void {
    this.setRecords(this.records());
  }

  hasChanges(): boolean {
    return this.controls.dirty;
  }

  private setRecords(records: Enrolment[]): void {
    this.records.set(records);
    this.controls.clear();
    records.forEach((r) =>
      this.controls.push(new FormControl<number | null>(Number(r.attendancePercentage), [
        Validators.required, Validators.min(0), Validators.max(100), AppValidators.maxDecimals(2),
      ])));
    this.controls.markAsPristine();
  }
}
