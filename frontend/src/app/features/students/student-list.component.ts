import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ListQuery, Student, STUDENT_STATUSES } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { StudentService } from '../../core/services/student.service';
import { ToastService } from '../../core/services/toast.service';
import { errorMessage } from '../../core/validators/app-validators';
import { PageHeaderComponent, PagedListBase, PaginationComponent, StatusBadgeComponent, TableCardComponent } from '../../shared/components';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';

@Component({
  selector: 'app-student-list',
  imports: [RouterLink, FormsModule, DatePipe, PageHeaderComponent, TableCardComponent, PaginationComponent, StatusBadgeComponent,
    InitialsPipe, StatusLabelPipe],
  templateUrl: './student-list.component.html',
})
export class StudentListComponent extends PagedListBase<Student> implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  readonly statuses = STUDENT_STATUSES;
  statusFilter = '';

  ngOnInit(): void {
    this.load();
  }

  protected fetch(query: ListQuery) {
    return this.studentService.list(query);
  }

  protected override filters(): ListQuery {
    return { status: this.statusFilter || null };
  }

  async remove(s: Student): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete student?',
      message: `${s.fullName} (${s.studentCode}) will be permanently deleted. Students with enrolments cannot be deleted; mark them INACTIVE instead.`,
      confirmText: 'Delete',
      tone: 'danger',
    });
    if (!ok) return;
    this.studentService.delete(s.studentId).subscribe({
      next: () => {
        this.toast.success('Student deleted', s.fullName);
        this.load();
      },
      error: (err) => this.toast.error('Student not deleted', errorMessage(err)),
    });
  }
}
