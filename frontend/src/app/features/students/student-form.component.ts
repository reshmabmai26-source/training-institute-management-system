import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { STUDENT_STATUSES, StudentRequest, StudentStatus } from '../../core/models';
import { StudentService } from '../../core/services/student.service';
import { ToastService } from '../../core/services/toast.service';
import { AppValidators, applyServerErrors, errorMessage, todayIso } from '../../core/validators/app-validators';
import { ErrorAlertComponent, FieldErrorComponent, LoadingSpinnerComponent, PageHeaderComponent } from '../../shared/components';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';

@Component({
  selector: 'app-student-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, FieldErrorComponent, LoadingSpinnerComponent, ErrorAlertComponent, StatusLabelPipe],
  templateUrl: './student-form.component.html',
})
export class StudentFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly studentService = inject(StudentService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly id = input<string>();
  readonly statuses = STUDENT_STATUSES;
  readonly today = todayIso();
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly submitError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    studentCode: ['', [Validators.required, Validators.maxLength(20), AppValidators.code]],
    fullName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', [Validators.required, AppValidators.phone]],
    qualification: ['', [Validators.maxLength(120)]],
    registrationDate: [todayIso(), [Validators.required, AppValidators.notFuture]],
    status: ['ACTIVE' as StudentStatus, [Validators.required]],
  });

  get isEdit(): boolean {
    return !!this.id();
  }

  ngOnInit(): void {
    if (this.isEdit) this.loadStudent();
  }

  loadStudent(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.studentService.get(Number(this.id())).subscribe({
      next: (s) => {
        this.form.patchValue({ ...s, phone: s.phone ?? '', qualification: s.qualification ?? '' });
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
    const body: StudentRequest = {
      studentCode: v.studentCode.trim(),
      fullName: v.fullName.trim(),
      email: v.email.trim(),
      phone: v.phone.trim(),
      qualification: v.qualification.trim() || null,
      registrationDate: v.registrationDate,
      status: v.status,
    };
    this.saving.set(true);
    this.submitError.set(null);
    const request = this.isEdit ? this.studentService.update(Number(this.id()), body) : this.studentService.create(body);
    request.subscribe({
      next: (saved) => {
        this.toast.success(this.isEdit ? 'Student updated' : 'Student registered', saved.fullName);
        this.router.navigate(['/students', saved.studentId]);
      },
      error: (err) => {
        this.saving.set(false);
        this.submitError.set(errorMessage(err));
        applyServerErrors(this.form, err);
      },
    });
  }
}
