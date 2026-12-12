import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ListQuery, Trainer } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { ToastService } from '../../core/services/toast.service';
import { TrainerService } from '../../core/services/trainer.service';
import { errorMessage } from '../../core/validators/app-validators';
import { ActiveBadgeComponent, PageHeaderComponent, PagedListBase, PaginationComponent, TableCardComponent } from '../../shared/components';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';

@Component({
  selector: 'app-trainer-list',
  imports: [RouterLink, FormsModule, PageHeaderComponent, TableCardComponent, PaginationComponent, ActiveBadgeComponent, InitialsPipe],
  templateUrl: './trainer-list.component.html',
})
export class TrainerListComponent extends PagedListBase<Trainer> implements OnInit {
  private readonly trainerService = inject(TrainerService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  activeFilter: '' | 'true' | 'false' = '';

  ngOnInit(): void {
    this.load();
  }

  protected fetch(query: ListQuery) {
    return this.trainerService.list(query);
  }

  protected override filters(): ListQuery {
    return { active: this.activeFilter || null };
  }

  async toggleActive(t: Trainer): Promise<void> {
    const activating = !t.active;
    const ok = await this.confirm.confirm({
      title: activating ? 'Activate trainer?' : 'Deactivate trainer?',
      message: activating
        ? `${t.fullName} can be assigned to new batches.`
        : `${t.fullName} will not be available for new batches. Existing batches are not affected.`,
      confirmText: activating ? 'Activate' : 'Deactivate',
      tone: activating ? 'primary' : 'warning',
    });
    if (!ok) return;
    this.trainerService.setActive(t.trainerId, activating).subscribe({
      next: () => {
        this.toast.success(activating ? 'Trainer activated' : 'Trainer deactivated', t.fullName);
        this.load();
      },
      error: (err) => this.toast.error('Status not changed', errorMessage(err)),
    });
  }

  async remove(t: Trainer): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete trainer?',
      message: `${t.fullName} (${t.trainerCode}) will be permanently deleted. Trainers assigned to batches cannot be deleted.`,
      confirmText: 'Delete',
      tone: 'danger',
    });
    if (!ok) return;
    this.trainerService.delete(t.trainerId).subscribe({
      next: () => {
        this.toast.success('Trainer deleted', t.fullName);
        this.load();
      },
      error: (err) => this.toast.error('Trainer not deleted', errorMessage(err)),
    });
  }
}
