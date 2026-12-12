import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, startWith } from 'rxjs';
import { BATCH_MODES, BATCH_STATUSES, BatchMode, BatchRequest, BatchStatus, Course, Trainer } from '../../core/models';
import { BatchService } from '../../core/services/batch.service';
import { CourseService } from '../../core/services/course.service';
import { ToastService } from '../../core/services/toast.service';
import { TrainerService } from '../../core/services/trainer.service';
import { AppValidators, applyServerErrors, errorMessage } from '../../core/validators/app-validators';
import { ErrorAlertComponent, FieldErrorComponent, LoadingSpinnerComponent, PageHeaderComponent } from '../../shared/components';
import { FeePipe } from '../../shared/pipes/inr-currency.pipe';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';

@Component({
  selector: 'app-batch-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, FieldErrorComponent, LoadingSpinnerComponent, ErrorAlertComponent,
    StatusLabelPipe, FeePipe],
  templateUrl: './batch-form.component.html',
})
export class BatchFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly batchService = inject(BatchService);
  private readonly courseService = inject(CourseService);
  private readonly trainerService = inject(TrainerService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly id = input<string>();
  /** Optional query parameter to preselect a course. */
  readonly courseId = input<string>();

  readonly modes = BATCH_MODES;
  readonly statuses = BATCH_STATUSES;
  readonly courses = signal<Course[]>([]);
  readonly trainers = signal<Trainer[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly submitError = signal<string | null>(null);
  private originalCourseId: number | null = null;
  private originalTrainerId: number | null = null;

  readonly form = this.fb.group(
    {
      batchCode: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(30), AppValidators.code]),
      courseId: this.fb.control<number | null>(null, Validators.required),
      trainerId: this.fb.control<number | null>(null, Validators.required),
      startDate: this.fb.nonNullable.control('', Validators.required),
      endDate: this.fb.nonNullable.control('', Validators.required),
      mode: this.fb.nonNullable.control<BatchMode>('OFFLINE', Validators.required),
      capacity: this.fb.control<number | null>(20, [Validators.required, AppValidators.positive, AppValidators.integer, Validators.max(500)]),
      status: this.fb.nonNullable.control<BatchStatus>('SCHEDULED', Validators.required),
    },
    { validators: AppValidators.dateRange('startDate', 'endDate') },
  );

  private readonly selectedCourseId = toSignal(this.form.controls.courseId.valueChanges.pipe(startWith(this.form.controls.courseId.value)));
  readonly selectedCourse = computed(() => this.courses().find((c) => c.courseId === this.selectedCourseId()) ?? null);

  get isEdit(): boolean {
    return !!this.id();
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set(null);
    forkJoin({ courses: this.courseService.all(), trainers: this.trainerService.all() }).subscribe({
      next: ({ courses, trainers }) => {
        if (this.isEdit) {
          this.batchService.get(Number(this.id())).subscribe({
            next: (b) => {
              this.originalCourseId = b.courseId;
              this.originalTrainerId = b.trainerId;
              this.setOptions(courses, trainers);
              this.form.patchValue(b);
              this.loading.set(false);
            },
            error: (err) => {
              this.loadError.set(errorMessage(err));
              this.loading.set(false);
            },
          });
        } else {
          this.setOptions(courses, trainers);
          if (this.courseId()) this.form.controls.courseId.setValue(Number(this.courseId()));
          this.loading.set(false);
        }
      },
      error: (err) => {
        this.loadError.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  /** Only active courses/trainers can be assigned; the batch's current ones stay selectable when editing. */
  private setOptions(courses: Course[], trainers: Trainer[]): void {
    this.courses.set(courses.filter((c) => c.active || c.courseId === this.originalCourseId));
    this.trainers.set(trainers.filter((t) => t.active || t.trainerId === this.originalTrainerId));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const body: BatchRequest = {
      batchCode: v.batchCode.trim(),
      courseId: v.courseId!,
      trainerId: v.trainerId!,
      startDate: v.startDate,
      endDate: v.endDate,
      mode: v.mode,
      capacity: Number(v.capacity),
      status: v.status,
    };
    this.saving.set(true);
    this.submitError.set(null);
    const request = this.isEdit ? this.batchService.update(Number(this.id()), body) : this.batchService.create(body);
    request.subscribe({
      next: (saved) => {
        this.toast.success(this.isEdit ? 'Batch updated' : 'Batch created', `${saved.batchCode} · ${saved.courseTitle}`);
        this.router.navigate(['/batches', saved.batchId]);
      },
      error: (err) => {
        this.saving.set(false);
        this.submitError.set(errorMessage(err));
        applyServerErrors(this.form, err);
      },
    });
  }
}
