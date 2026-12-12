import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Batch, BATCH_MODES, BATCH_STATUSES, Course, ListQuery } from '../../core/models';
import { BatchService } from '../../core/services/batch.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { CourseService } from '../../core/services/course.service';
import { ToastService } from '../../core/services/toast.service';
import { errorMessage } from '../../core/validators/app-validators';
import {
  MeterComponent, PageHeaderComponent, PagedListBase, PaginationComponent, StatusBadgeComponent, TableCardComponent,
} from '../../shared/components';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';

@Component({
  selector: 'app-batch-list',
  imports: [RouterLink, FormsModule, DatePipe, PageHeaderComponent, TableCardComponent, PaginationComponent, StatusBadgeComponent,
    MeterComponent, StatusLabelPipe],
  templateUrl: './batch-list.component.html',
})
export class BatchListComponent extends PagedListBase<Batch> implements OnInit {
  private readonly batchService = inject(BatchService);
  private readonly courseService = inject(CourseService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  readonly statuses = BATCH_STATUSES;
  readonly modes = BATCH_MODES;
  readonly courses = signal<Course[]>([]);
  statusFilter = '';
  modeFilter = '';
  courseFilter = '';

  ngOnInit(): void {
    this.courseService.all().subscribe({ next: (c) => this.courses.set(c) });
    this.load();
  }

  protected fetch(query: ListQuery) {
    return this.batchService.list(query);
  }

  protected override filters(): ListQuery {
    return { status: this.statusFilter || null, mode: this.modeFilter || null, courseId: this.courseFilter || null };
  }

  clearFilters(): void {
    this.statusFilter = '';
    this.modeFilter = '';
    this.courseFilter = '';
    this.applyFilters();
  }

  async cancelBatch(b: Batch): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Cancel batch?',
      message: `${b.batchCode} (${b.courseTitle}) will be marked as cancelled and will stop accepting enrolments.`,
      confirmText: 'Cancel batch',
      cancelText: 'Keep batch',
      tone: 'warning',
      icon: 'bi-calendar-x',
    });
    if (!ok) return;
    this.batchService.cancel(b.batchId).subscribe({
      next: () => {
        this.toast.success('Batch cancelled', b.batchCode);
        this.load();
      },
      error: (err) => this.toast.error('Batch not cancelled', errorMessage(err)),
    });
  }

  async remove(b: Batch): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete batch?',
      message: `${b.batchCode} will be permanently deleted. Batches with enrolments cannot be deleted; cancel them instead.`,
      confirmText: 'Delete',
      tone: 'danger',
    });
    if (!ok) return;
    this.batchService.delete(b.batchId).subscribe({
      next: () => {
        this.toast.success('Batch deleted', b.batchCode);
        this.load();
      },
      error: (err) => this.toast.error('Batch not deleted', errorMessage(err)),
    });
  }
}
