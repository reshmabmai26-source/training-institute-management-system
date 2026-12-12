export interface Trainer {
  trainerId: number;
  trainerCode: string;
  fullName: string;
  email: string;
  phone: string | null;
  expertise: string | null;
  active: boolean;
  batchCount: number;
}

export interface TrainerRequest {
  trainerCode: string;
  fullName: string;
  email: string;
  phone: string | null;
  expertise: string | null;
  active: boolean;
}
