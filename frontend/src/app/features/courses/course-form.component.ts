import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CourseRequest } from '../../core/models';
import { CourseService } from '../../core/services/course.service';
import { ToastService } from '../../core/services/toast.service';
import { AppValidators, applyServerErrors, errorMessage } from '../../core/validators/app-validators';
import { ErrorAlertComponent, FieldErrorComponent, LoadingSpinnerComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-course-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, FieldErrorComponent, LoadingSpinnerComponent, ErrorAlertComponent],
  templateUrl: './course-form.component.html',
})
export class CourseFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly courseService = inject(CourseService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  /** Route parameter (present only when editing). */
  readonly id = input<string>();

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly submitError = signal<string | null>(null);
  readonly categories = ['Software Development', 'Data Science', 'Web Development', 'Databases', 'Cloud Computing', 'DevOps', 'Design', 'Networking'];

  readonly form = this.fb.nonNullable.group({
    courseCode: ['', [Validators.required, Validators.maxLength(20), AppValidators.code]],
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
    category: ['', [Validators.maxLength(80)]],
    durationHours: [null as number | null, [Validators.required, AppValidators.positive, AppValidators.integer, Validators.max(2000)]],
    fee: [null as number | null, [Validators.required, Validators.min(0), Validators.max(99999999.99), AppValidators.maxDecimals(2)]],
    description: ['', [Validators.maxLength(1000)]],
    active: [true],
  });

  get isEdit(): boolean {
    return !!this.id();
  }

  ngOnInit(): void {
    if (this.isEdit) this.loadCourse();
  }

  loadCourse(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.courseService.get(Number(this.id())).subscribe({
      next: (c) => {
        this.form.patchValue({ ...c, category: c.category ?? '', description: c.description ?? '' });
        this.loading.set(false);
      },
      error: (err) => {
        this.loadError.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const body: CourseRequest = {
      courseCode: v.courseCode.trim(),
      title: v.title.trim(),
      category: v.category.trim() || null,
      durationHours: Number(v.durationHours),
      fee: Number(v.fee),
      description: v.description.trim() || null,
      active: v.active,
    };
    this.saving.set(true);
    this.submitError.set(null);
    const request = this.isEdit ? this.courseService.update(Number(this.id()), body) : this.courseService.create(body);
    request.subscribe({
      next: (saved) => {
        this.toast.success(this.isEdit ? 'Course updated' : 'Course created', `${saved.courseCode} · ${saved.title}`);
        this.router.navigate(['/courses', saved.courseId]);
      },
      error: (err) => {
        this.saving.set(false);
        this.submitError.set(errorMessage(err));
        applyServerErrors(this.form, err);
      },
    });
  }
}
