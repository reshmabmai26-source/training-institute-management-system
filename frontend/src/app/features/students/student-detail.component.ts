import { DatePipe } from '@angular/common';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Enrolment, Student, STUDENT_STATUSES, StudentStatus } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { EnrolmentService } from '../../core/services/enrolment.service';
import { StudentService } from '../../core/services/student.service';
import { ToastService } from '../../core/services/toast.service';
import { errorMessage } from '../../core/validators/app-validators';
import {
  EmptyStateComponent, ErrorAlertComponent, LoadingSpinnerComponent, MeterComponent, PageHeaderComponent, StatusBadgeComponent,
} from '../../shared/components';
import { InitialsPipe } from '../../shared/pipes/initials.pipe';
import { StatusLabelPipe } from '../../shared/pipes/status-label.pipe';

@Component({
  selector: 'app-student-detail',
  imports: [RouterLink, DatePipe, FormsModule, PageHeaderComponent, LoadingSpinnerComponent, ErrorAlertComponent, StatusBadgeComponent,
    EmptyStateComponent, MeterComponent, InitialsPipe, StatusLabelPipe],
  templateUrl: './student-detail.component.html',
})
export class StudentDetailComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly enrolmentService = inject(EnrolmentService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();
  readonly statuses = STUDENT_STATUSES;
  readonly student = signal<Student | null>(null);
  readonly enrolments = signal<Enrolment[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly updatingStatus = signal(false);
  newStatus: StudentStatus = 'ACTIVE';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    const id = Number(this.id());
    this.studentService.get(id).subscribe({
      next: (s) => {
        this.student.set(s);
        this.newStatus = s.status;
        this.loading.set(false);
        this.enrolmentService.list({ studentId: id, size: 100, sort: 'enrolmentDate,desc' })
          .subscribe({ next: (p) => this.enrolments.set(p.content) });
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  updateStatus(s: Student): void {
    if (this.newStatus === s.status) return;
    this.updatingStatus.set(true);
    this.studentService.updateStatus(s.studentId, this.newStatus).subscribe({
      next: (updated) => {
        this.student.set(updated);
        this.updatingStatus.set(false);
        this.toast.success('Status updated', `${updated.fullName} is now ${updated.status.toLowerCase()}.`);
      },
      error: (err) => {
        this.updatingStatus.set(false);
        this.toast.error('Status not updated', errorMessage(err));
      },
    });
  }

  async remove(s: Student): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete student?', message: `${s.fullName} will be permanently deleted.`, confirmText: 'Delete', tone: 'danger',
    });
    if (!ok) return;
    this.studentService.delete(s.studentId).subscribe({
      next: () => {
        this.toast.success('Student deleted', s.fullName);
        this.router.navigate(['/students']);
      },
      error: (err) => this.toast.error('Student not deleted', errorMessage(err)),
    });
  }
}
