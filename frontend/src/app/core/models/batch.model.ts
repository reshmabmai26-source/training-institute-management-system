export type BatchMode = 'ONLINE' | 'OFFLINE' | 'HYBRID';
export type BatchStatus = 'SCHEDULED' | 'RUNNING' | 'COMPLETED' | 'CANCELLED';

export const BATCH_MODES: BatchMode[] = ['ONLINE', 'OFFLINE', 'HYBRID'];
export const BATCH_STATUSES: BatchStatus[] = ['SCHEDULED', 'RUNNING', 'COMPLETED', 'CANCELLED'];

export interface Batch {
  batchId: number;
  batchCode: string;
  courseId: number;
  courseCode: string;
  courseTitle: string;
  trainerId: number;
  trainerCode: string;
  trainerName: string;
  startDate: string;
  endDate: string;
  mode: BatchMode;
  capacity: number;
  status: BatchStatus;
  enrolledCount: number;
  waitlistedCount: number;
  availableSeats: number;
}

export interface BatchRequest {
  batchCode: string;
  courseId: number;
  trainerId: number;
  startDate: string;
  endDate: string;
  mode: BatchMode;
  capacity: number;
  status: BatchStatus;
}

export interface BatchSummary {
  batch: Batch;
  enrolledCount: number;
  waitlistedCount: number;
  completedCount: number;
  withdrawnCount: number;
  totalEnrolments: number;
  availableSeats: number;
  occupancyPercentage: number;
  averageAttendance: number;
  acceptingEnrolments: boolean;
}
