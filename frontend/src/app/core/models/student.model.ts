export type StudentStatus = 'ACTIVE' | 'INACTIVE' | 'GRADUATED' | 'SUSPENDED';

export const STUDENT_STATUSES: StudentStatus[] = ['ACTIVE', 'INACTIVE', 'GRADUATED', 'SUSPENDED'];

export interface Student {
  studentId: number;
  studentCode: string;
  fullName: string;
  email: string;
  phone: string | null;
  qualification: string | null;
  registrationDate: string;
  status: StudentStatus;
  enrolmentCount: number;
}

export interface StudentRequest {
  studentCode: string;
  fullName: string;
  email: string;
  phone: string;
  qualification: string | null;
  registrationDate: string | null;
  status: StudentStatus;
}
