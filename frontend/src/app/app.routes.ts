import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Dashboard | Training Institute',
    data: { section: 'Dashboard' },
    loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'courses',
    data: { section: 'Course Management' },
    children: [
      { path: '', title: 'Courses | Training Institute', loadComponent: () => import('./features/courses/course-list.component').then((m) => m.CourseListComponent) },
      { path: 'new', title: 'New Course | Training Institute', loadComponent: () => import('./features/courses/course-form.component').then((m) => m.CourseFormComponent) },
      { path: ':id', title: 'Course Details | Training Institute', loadComponent: () => import('./features/courses/course-detail.component').then((m) => m.CourseDetailComponent) },
      { path: ':id/edit', title: 'Edit Course | Training Institute', loadComponent: () => import('./features/courses/course-form.component').then((m) => m.CourseFormComponent) },
    ],
  },
  {
    path: 'trainers',
    data: { section: 'Trainer Management' },
    children: [
      { path: '', title: 'Trainers | Training Institute', loadComponent: () => import('./features/trainers/trainer-list.component').then((m) => m.TrainerListComponent) },
      { path: 'new', title: 'New Trainer | Training Institute', loadComponent: () => import('./features/trainers/trainer-form.component').then((m) => m.TrainerFormComponent) },
      { path: ':id', title: 'Trainer Details | Training Institute', loadComponent: () => import('./features/trainers/trainer-detail.component').then((m) => m.TrainerDetailComponent) },
      { path: ':id/edit', title: 'Edit Trainer | Training Institute', loadComponent: () => import('./features/trainers/trainer-form.component').then((m) => m.TrainerFormComponent) },
    ],
  },
  {
    path: 'students',
    data: { section: 'Student Management' },
    children: [
      { path: '', title: 'Students | Training Institute', loadComponent: () => import('./features/students/student-list.component').then((m) => m.StudentListComponent) },
      { path: 'new', title: 'New Student | Training Institute', loadComponent: () => import('./features/students/student-form.component').then((m) => m.StudentFormComponent) },
      { path: ':id', title: 'Student Details | Training Institute', loadComponent: () => import('./features/students/student-detail.component').then((m) => m.StudentDetailComponent) },
      { path: ':id/edit', title: 'Edit Student | Training Institute', loadComponent: () => import('./features/students/student-form.component').then((m) => m.StudentFormComponent) },
    ],
  },
  {
    path: 'batches',
    data: { section: 'Batch Management' },
    children: [
      { path: '', title: 'Batches | Training Institute', loadComponent: () => import('./features/batches/batch-list.component').then((m) => m.BatchListComponent) },
      { path: 'new', title: 'New Batch | Training Institute', loadComponent: () => import('./features/batches/batch-form.component').then((m) => m.BatchFormComponent) },
      { path: ':id', title: 'Batch Roster | Training Institute', data: { section: 'Batch Roster' }, loadComponent: () => import('./features/batches/batch-roster.component').then((m) => m.BatchRosterComponent) },
      { path: ':id/edit', title: 'Edit Batch | Training Institute', loadComponent: () => import('./features/batches/batch-form.component').then((m) => m.BatchFormComponent) },
    ],
  },
  {
    path: 'enrolments',
    data: { section: 'Enrolment Management' },
    children: [
      { path: '', title: 'Enrolments | Training Institute', loadComponent: () => import('./features/enrolments/enrolment-list.component').then((m) => m.EnrolmentListComponent) },
      { path: 'new', title: 'New Enrolment | Training Institute', loadComponent: () => import('./features/enrolments/enrolment-form.component').then((m) => m.EnrolmentFormComponent) },
      { path: ':id', title: 'Enrolment Details | Training Institute', loadComponent: () => import('./features/enrolments/enrolment-detail.component').then((m) => m.EnrolmentDetailComponent) },
      { path: ':id/edit', title: 'Edit Enrolment | Training Institute', loadComponent: () => import('./features/enrolments/enrolment-form.component').then((m) => m.EnrolmentFormComponent) },
    ],
  },
  {
    path: 'attendance',
    title: 'Attendance | Training Institute',
    data: { section: 'Attendance Overview' },
    loadComponent: () => import('./features/attendance/attendance.component').then((m) => m.AttendanceComponent),
  },
  {
    path: '**',
    title: 'Page Not Found | Training Institute',
    data: { section: 'Page Not Found' },
    loadComponent: () => import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
