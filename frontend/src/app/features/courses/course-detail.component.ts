import { DatePipe } from '@angular/common';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Batch, Course } from '../../core/models';
import { BatchService } from '../../core/services/batch.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { CourseService } from '../../core/services/course.service';
import { ToastService } from '../../core/services/toast.service';
import { errorMessage } from '../../core/validators/app-validators';
import {
  ActiveBadgeComponent, EmptyStateComponent, ErrorAlertComponent, LoadingSpinnerComponent, MeterComponent,
  PageHeaderComponent, StatusBadgeComponent,
} from '../../shared/components';
import { FeePipe } from '../../shared/pipes/inr-currency.pipe';

@Component({
  selector: 'app-course-detail',
  imports: [RouterLink, DatePipe, PageHeaderComponent, LoadingSpinnerComponent, ErrorAlertComponent, ActiveBadgeComponent,
    StatusBadgeComponent, EmptyStateComponent, MeterComponent, FeePipe],
  templateUrl: './course-detail.component.html',
})
export class CourseDetailComponent implements OnInit {
  private readonly courseService = inject(CourseService);
  private readonly batchService = inject(BatchService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();
  readonly course = signal<Course | null>(null);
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
    this.courseService.get(id).subscribe({
      next: (c) => {
        this.course.set(c);
        this.loading.set(false);
        this.batchService.all({ courseId: id }).subscribe({ next: (b) => this.batches.set(b) });
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  async toggleActive(c: Course): Promise<void> {
    const ok = await this.confirm.confirm({
      title: c.active ? 'Deactivate course?' : 'Activate course?',
      message: c.active ? 'The course will not be available for new batches.' : 'The course will be available for new batches.',
      confirmText: c.active ? 'Deactivate' : 'Activate',
      tone: c.active ? 'warning' : 'primary',
    });
    if (!ok) return;
    this.courseService.setActive(c.courseId, !c.active).subscribe({
      next: (updated) => {
        this.course.set(updated);
        this.toast.success(updated.active ? 'Course activated' : 'Course deactivated');
      },
      error: (err) => this.toast.error('Status not changed', errorMessage(err)),
    });
  }

  async remove(c: Course): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete course?', message: `"${c.title}" will be permanently deleted.`, confirmText: 'Delete', tone: 'danger',
    });
    if (!ok) return;
    this.courseService.delete(c.courseId).subscribe({
      next: () => {
        this.toast.success('Course deleted', c.title);
        this.router.navigate(['/courses']);
      },
      error: (err) => this.toast.error('Course not deleted', errorMessage(err)),
    });
  }
}
