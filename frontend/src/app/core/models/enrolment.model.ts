import { BatchStatus } from './batch.model';

export type EnrolmentStatus = 'ENROLLED' | 'WAITLISTED' | 'COMPLETED' | 'WITHDRAWN';

export const ENROLMENT_STATUSES: EnrolmentStatus[] = ['ENROLLED', 'WAITLISTED', 'COMPLETED', 'WITHDRAWN'];

export interface Enrolment {
  enrolmentId: number;
  studentId: number;
  studentCode: string;
  studentName: string;
  studentEmail: string;
  batchId: number;
  batchCode: string;
  courseTitle: string;
  batchStatus: BatchStatus;
  enrolmentDate: string;
  status: EnrolmentStatus;
  attendancePercentage: number;
  remarks: string | null;
}

export interface EnrolmentRequest {
  studentId: number;
  batchId: number;
  enrolmentDate: string | null;
  status: EnrolmentStatus;
  attendancePercentage?: number | null;
  remarks: string | null;
}

export interface AttendanceEntry {
  enrolmentId: number;
  attendancePercentage: number;
}
