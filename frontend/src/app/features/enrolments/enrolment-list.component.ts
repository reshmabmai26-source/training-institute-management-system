import { DatePipe } from '@angular/common';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Batch, Enrolment, ENROLMENT_STATUSES, ListQuery } from '../../core/models';
import { BatchService } from '../../core/services/batch.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { EnrolmentService } from '../../core/services/enrolment.service';
import { ToastService } from '../../core/services/toast.service';
import { errorMessage } from '../../core/validators/app-validators';
import {
  MeterComponent, PageHeaderComponent, PagedListBase, PaginationComponent, StatusBadgeComponent, TableCardComponent,
} from '../../shared/components';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';

@Component({
  selector: 'app-enrolment-list',
  imports: [RouterLink, FormsModule, DatePipe, PageHeaderComponent, TableCardComponent, PaginationComponent, StatusBadgeComponent,
    MeterComponent, InitialsPipe, StatusLabelPipe],
  templateUrl: './enrolment-list.component.html',
})
export class EnrolmentListComponent extends PagedListBase<Enrolment> implements OnInit {
  private readonly enrolmentService = inject(EnrolmentService);
  private readonly batchService = inject(BatchService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  /** Optional query parameter to preselect the batch filter. */
  readonly batchId = input<string>();

  readonly statuses = ENROLMENT_STATUSES;
  readonly batches = signal<Batch[]>([]);
  statusFilter = '';
  batchFilter = '';

  ngOnInit(): void {
    if (this.batchId()) this.batchFilter = this.batchId()!;
    this.batchService.all().subscribe({ next: (b) => this.batches.set(b) });
    this.load();
  }

  protected fetch(query: ListQuery) {
    return this.enrolmentService.list({ sort: 'enrolmentDate,desc', ...query });
  }

  protected override filters(): ListQuery {
    return { status: this.statusFilter || null, batchId: this.batchFilter || null };
  }

  clearFilters(): void {
    this.statusFilter = '';
    this.batchFilter = '';
    this.applyFilters();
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
      next: () => {
        this.toast.success('Enrolment withdrawn', `${e.studentName} · ${e.batchCode}`);
        this.load();
      },
      error: (err) => this.toast.error('Not withdrawn', errorMessage(err)),
    });
  }

  async remove(e: Enrolment): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete enrolment record?',
      message: `The enrolment of ${e.studentName} in ${e.batchCode} will be permanently deleted. Prefer "Withdraw" to keep history.`,
      confirmText: 'Delete',
      tone: 'danger',
    });
    if (!ok) return;
    this.enrolmentService.delete(e.enrolmentId).subscribe({
      next: () => {
        this.toast.success('Enrolment deleted');
        this.load();
      },
      error: (err) => this.toast.error('Not deleted', errorMessage(err)),
    });
  }
}
