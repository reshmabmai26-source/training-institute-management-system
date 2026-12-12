import { Batch } from './batch.model';
import { Enrolment } from './enrolment.model';

export interface DashboardSummary {
  totalCourses: number;
  activeCourses: number;
  totalTrainers: number;
  activeTrainers: number;
  totalStudents: number;
  activeStudents: number;
  totalBatches: number;
  runningBatches: number;
  scheduledBatches: number;
  completedBatches: number;
  cancelledBatches: number;
  activeEnrolments: number;
  availableSeats: number;
  enrolmentStatusCounts: Record<string, number>;
  batchStatusCounts: Record<string, number>;
  upcomingBatches: Batch[];
  recentEnrolments: Enrolment[];
}
