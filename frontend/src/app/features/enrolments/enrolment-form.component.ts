import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, startWith } from 'rxjs';
import { AppError, Batch, Enrolment, ENROLMENT_STATUSES, EnrolmentRequest, EnrolmentStatus, Student } from '../../core/models';
import { BatchService } from '../../core/services/batch.service';
import { EnrolmentService } from '../../core/services/enrolment.service';
import { StudentService } from '../../core/services/student.service';
import { ToastService } from '../../core/services/toast.service';
import { AppValidators, applyServerErrors, errorMessage, todayIso } from '../../core/validators/app-validators';
import {
  ErrorAlertComponent, FieldErrorComponent, LoadingSpinnerComponent, MeterComponent, PageHeaderComponent, StatusBadgeComponent,
} from '../../shared/components';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';

@Component({
  selector: 'app-enrolment-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, FieldErrorComponent, LoadingSpinnerComponent, ErrorAlertComponent,
    StatusBadgeComponent, MeterComponent, StatusLabelPipe],
  templateUrl: './enrolment-form.component.html',
})
export class EnrolmentFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly enrolmentService = inject(EnrolmentService);
  private readonly studentService = inject(StudentService);
  private readonly batchService = inject(BatchService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly id = input<string>();
  /** Optional query parameters to preselect values. */
  readonly studentId = input<string>();
  readonly batchId = input<string>();

  readonly today = todayIso();
  readonly students = signal<Student[]>([]);
  readonly batches = signal<Batch[]>([]);
  readonly original = signal<Enrolment | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly submitError = signal<string | null>(null);
  readonly capacityError = signal(false);

  readonly form = this.fb.group({
    studentId: this.fb.control<number | null>(null, Validators.required),
    batchId: this.fb.control<number | null>(null, Validators.required),
    enrolmentDate: this.fb.nonNullable.control(todayIso(), [Validators.required, AppValidators.notFuture]),
    status: this.fb.nonNullable.control<EnrolmentStatus>('ENROLLED', Validators.required),
    attendancePercentage: this.fb.control<number | null>(0, [Validators.required, Validators.min(0), Validators.max(100), AppValidators.maxDecimals(2)]),
    remarks: this.fb.nonNullable.control('', Validators.maxLength(500)),
  });

  private readonly batchValue = toSignal(this.form.controls.batchId.valueChanges.pipe(startWith(this.form.controls.batchId.value)));
  private readonly statusValue = toSignal(this.form.controls.status.valueChanges.pipe(startWith(this.form.controls.status.value)));

  readonly selectedBatch = computed(() => this.batches().find((b) => b.batchId === this.batchValue()) ?? null);

  /** True when the chosen batch has no free seat for a new ENROLLED record. */
  readonly batchFull = computed(() => {
    const b = this.selectedBatch();
    if (!b || this.statusValue() !== 'ENROLLED') return false;
    const o = this.original();
    const alreadyHoldsSeat = !!o && o.batchId === b.batchId && o.status === 'ENROLLED';
    return !alreadyHoldsSeat && b.availableSeats <= 0;
  });

  get isEdit(): boolean {
    return !!this.id();
  }

  get statusOptions(): EnrolmentStatus[] {
    return this.isEdit ? ENROLMENT_STATUSES : ['ENROLLED', 'WAITLISTED'];
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set(null);
    forkJoin({ students: this.studentService.all(), batches: this.batchService.all() }).subscribe({
      next: ({ students, batches }) => {
        if (this.isEdit) {
          this.enrolmentService.get(Number(this.id())).subscribe({
            next: (e) => {
              this.original.set(e);
              this.students.set(students.filter((s) => s.status === 'ACTIVE' || s.studentId === e.studentId));
              this.batches.set(batches.filter((b) => this.isOpen(b) || b.batchId === e.batchId));
              this.form.patchValue({ ...e, remarks: e.remarks ?? '' });
              this.loading.set(false);
            },
            error: (err) => {
              this.loadError.set(errorMessage(err));
              this.loading.set(false);
            },
          });
        } else {
          this.students.set(students.filter((s) => s.status === 'ACTIVE'));
          this.batches.set(batches.filter((b) => this.isOpen(b)));
          if (this.studentId()) this.form.controls.studentId.setValue(Number(this.studentId()));
          if (this.batchId()) this.form.controls.batchId.setValue(Number(this.batchId()));
          this.loading.set(false);
        }
      },
      error: (err) => {
        this.loadError.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  useWaitlist(): void {
    this.form.controls.status.setValue('WAITLISTED');
    this.capacityError.set(false);
    this.submitError.set(null);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const body: EnrolmentRequest = {
      studentId: v.studentId!,
      batchId: v.batchId!,
      enrolmentDate: v.enrolmentDate,
      status: v.status,
      attendancePercentage: this.isEdit ? Number(v.attendancePercentage) : null,
      remarks: v.remarks.trim() || null,
    };
    this.saving.set(true);
    this.submitError.set(null);
    this.capacityError.set(false);
    const request = this.isEdit ? this.enrolmentService.update(Number(this.id()), body) : this.enrolmentService.create(body);
    request.subscribe({
      next: (saved) => {
        this.toast.success(this.isEdit ? 'Enrolment updated' : 'Student enrolled', `${saved.studentName} · ${saved.batchCode} (${saved.status.toLowerCase()})`);
        this.router.navigate(['/enrolments', saved.enrolmentId]);
      },
      error: (err) => {
        this.saving.set(false);
        this.submitError.set(errorMessage(err));
        this.capacityError.set(err instanceof AppError && err.status === 409 && err.message.includes('is full'));
        applyServerErrors(this.form, err);
      },
    });
  }

  private isOpen(b: Batch): boolean {
    return b.status === 'SCHEDULED' || b.status === 'RUNNING';
  }
}
