export interface Course {
  courseId: number;
  courseCode: string;
  title: string;
  category: string | null;
  durationHours: number;
  fee: number;
  description: string | null;
  active: boolean;
  batchCount: number;
}

export interface CourseRequest {
  courseCode: string;
  title: string;
  category: string | null;
  durationHours: number;
  fee: number;
  description: string | null;
  active: boolean;
}
