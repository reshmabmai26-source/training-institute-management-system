import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Course, ListQuery } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { CourseService } from '../../core/services/course.service';
import { ToastService } from '../../core/services/toast.service';
import { errorMessage } from '../../core/validators/app-validators';
import { ActiveBadgeComponent, PageHeaderComponent, PagedListBase, PaginationComponent, TableCardComponent } from '../../shared/components';
import { FeePipe } from '../../shared/pipes/inr-currency.pipe';

@Component({
  selector: 'app-course-list',
  imports: [RouterLink, FormsModule, PageHeaderComponent, TableCardComponent, PaginationComponent, ActiveBadgeComponent, FeePipe],
  templateUrl: './course-list.component.html',
})
export class CourseListComponent extends PagedListBase<Course> implements OnInit {
  private readonly courseService = inject(CourseService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  activeFilter: '' | 'true' | 'false' = '';

  ngOnInit(): void {
    this.load();
  }

  protected fetch(query: ListQuery) {
    return this.courseService.list(query);
  }

  protected override filters(): ListQuery {
    return { active: this.activeFilter || null };
  }

  async toggleActive(course: Course): Promise<void> {
    const activating = !course.active;
    const ok = await this.confirm.confirm({
      title: activating ? 'Activate course?' : 'Deactivate course?',
      message: activating
        ? `${course.title} will be available for new batches.`
        : `${course.title} will no longer be available for new batches. Existing batches are not affected.`,
      confirmText: activating ? 'Activate' : 'Deactivate',
      tone: activating ? 'primary' : 'warning',
      icon: activating ? 'bi-toggle-on' : 'bi-toggle-off',
    });
    if (!ok) return;
    this.courseService.setActive(course.courseId, activating).subscribe({
      next: () => {
        this.toast.success(activating ? 'Course activated' : 'Course deactivated', course.title);
        this.load();
      },
      error: (err) => this.toast.error('Status not changed', errorMessage(err)),
    });
  }

  async remove(course: Course): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete course?',
      message: `"${course.title}" (${course.courseCode}) will be permanently deleted. Courses with batches cannot be deleted.`,
      confirmText: 'Delete',
      tone: 'danger',
    });
    if (!ok) return;
    this.courseService.delete(course.courseId).subscribe({
      next: () => {
        this.toast.success('Course deleted', course.title);
        this.load();
      },
      error: (err) => this.toast.error('Course not deleted', errorMessage(err)),
    });
  }
}
