import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TrainerRequest } from '../../core/models';
import { ToastService } from '../../core/services/toast.service';
import { TrainerService } from '../../core/services/trainer.service';
import { AppValidators, applyServerErrors, errorMessage } from '../../core/validators/app-validators';
import { ErrorAlertComponent, FieldErrorComponent, LoadingSpinnerComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-trainer-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, FieldErrorComponent, LoadingSpinnerComponent, ErrorAlertComponent],
  templateUrl: './trainer-form.component.html',
})
export class TrainerFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly trainerService = inject(TrainerService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly id = input<string>();
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly submitError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    trainerCode: ['', [Validators.required, Validators.maxLength(20), AppValidators.code]],
    fullName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', [AppValidators.phone]],
    expertise: ['', [Validators.maxLength(255)]],
    active: [true],
  });

  get isEdit(): boolean {
    return !!this.id();
  }

  ngOnInit(): void {
    if (this.isEdit) this.loadTrainer();
  }

  loadTrainer(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.trainerService.get(Number(this.id())).subscribe({
      next: (t) => {
        this.form.patchValue({ ...t, phone: t.phone ?? '', expertise: t.expertise ?? '' });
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
    const body: TrainerRequest = {
      trainerCode: v.trainerCode.trim(),
      fullName: v.fullName.trim(),
      email: v.email.trim(),
      phone: v.phone.trim() || null,
      expertise: v.expertise.trim() || null,
      active: v.active,
    };
    this.saving.set(true);
    this.submitError.set(null);
    const request = this.isEdit ? this.trainerService.update(Number(this.id()), body) : this.trainerService.create(body);
    request.subscribe({
      next: (saved) => {
        this.toast.success(this.isEdit ? 'Trainer updated' : 'Trainer created', saved.fullName);
        this.router.navigate(['/trainers', saved.trainerId]);
      },
      error: (err) => {
        this.saving.set(false);
        this.submitError.set(errorMessage(err));
        applyServerErrors(this.form, err);
      },
    });
  }
}
