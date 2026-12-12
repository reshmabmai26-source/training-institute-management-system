import { DatePipe } from '@angular/common';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Batch, Trainer } from '../../core/models';
import { BatchService } from '../../core/services/batch.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { ToastService } from '../../core/services/toast.service';
import { TrainerService } from '../../core/services/trainer.service';
import { errorMessage } from '../../core/validators/app-validators';
import {
  ActiveBadgeComponent, EmptyStateComponent, ErrorAlertComponent, LoadingSpinnerComponent, PageHeaderComponent, StatusBadgeComponent,
} from '../../shared/components';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';

@Component({
  selector: 'app-trainer-detail',
  imports: [RouterLink, DatePipe, PageHeaderComponent, LoadingSpinnerComponent, ErrorAlertComponent, ActiveBadgeComponent,
    StatusBadgeComponent, EmptyStateComponent, InitialsPipe],
  templateUrl: './trainer-detail.component.html',
})
export class TrainerDetailComponent implements OnInit {
  private readonly trainerService = inject(TrainerService);
  private readonly batchService = inject(BatchService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();
  readonly trainer = signal<Trainer | null>(null);
  readonly batches = signal<Batch[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    const id = Number(this.id());
    this.trainerService.get(id).subscribe({
      next: (t) => {
        this.trainer.set(t);
        this.loading.set(false);
        this.batchService.all({ trainerId: id }).subscribe({ next: (b) => this.batches.set(b) });
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  async toggleActive(t: Trainer): Promise<void> {
    const ok = await this.confirm.confirm({
      title: t.active ? 'Deactivate trainer?' : 'Activate trainer?',
      message: t.active ? 'The trainer will not be available for new batches.' : 'The trainer can be assigned to new batches.',
      confirmText: t.active ? 'Deactivate' : 'Activate',
      tone: t.active ? 'warning' : 'primary',
    });
    if (!ok) return;
    this.trainerService.setActive(t.trainerId, !t.active).subscribe({
      next: (updated) => {
        this.trainer.set(updated);
        this.toast.success(updated.active ? 'Trainer activated' : 'Trainer deactivated');
      },
      error: (err) => this.toast.error('Status not changed', errorMessage(err)),
    });
  }

  async remove(t: Trainer): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete trainer?', message: `${t.fullName} will be permanently deleted.`, confirmText: 'Delete', tone: 'danger',
    });
    if (!ok) return;
    this.trainerService.delete(t.trainerId).subscribe({
      next: () => {
        this.toast.success('Trainer deleted', t.fullName);
        this.router.navigate(['/trainers']);
      },
      error: (err) => this.toast.error('Trainer not deleted', errorMessage(err)),
    });
  }
}
