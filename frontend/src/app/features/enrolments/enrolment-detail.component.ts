import { DatePipe } from '@angular/common';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Enrolment } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { EnrolmentService } from '../../core/services/enrolment.service';
import { ToastService } from '../../core/services/toast.service';
import { errorMessage } from '../../core/validators/app-validators';
import { ErrorAlertComponent, LoadingSpinnerComponent, MeterComponent, PageHeaderComponent, StatusBadgeComponent } from '../../shared/components';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';

@Component({
  selector: 'app-enrolment-detail',
  imports: [RouterLink, DatePipe, PageHeaderComponent, LoadingSpinnerComponent, ErrorAlertComponent, StatusBadgeComponent, MeterComponent, InitialsPipe],
  templateUrl: './enrolment-detail.component.html',
})
export class EnrolmentDetailComponent implements OnInit {
  private readonly enrolmentService = inject(EnrolmentService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();
  readonly enrolment = signal<Enrolment | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.enrolmentService.get(Number(this.id())).subscribe({
      next: (e) => {
        this.enrolment.set(e);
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
      message: `${e.studentName} will be withdrawn from ${e.batchCode} and the seat will be released.`,
      confirmText: 'Withdraw',
      tone: 'warning',
      icon: 'bi-person-dash',
    });
    if (!ok) return;
    this.enrolmentService.withdraw(e.enrolmentId).subscribe({
      next: (updated) => {
        this.enrolment.set(updated);
        this.toast.success('Enrolment withdrawn', e.studentName);
      },
      error: (err) => this.toast.error('Not withdrawn', errorMessage(err)),
    });
  }

  async remove(e: Enrolment): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete enrolment record?', message: 'This permanently removes the record. Prefer "Withdraw" to keep history.',
      confirmText: 'Delete', tone: 'danger',
    });
    if (!ok) return;
    this.enrolmentService.delete(e.enrolmentId).subscribe({
      next: () => {
        this.toast.success('Enrolment deleted');
        this.router.navigate(['/enrolments']);
      },
      error: (err) => this.toast.error('Not deleted', errorMessage(err)),
    });
  }
}
