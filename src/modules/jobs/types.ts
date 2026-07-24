export type JobStatus = 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type JobPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface Job {
  id: string;
  customerId: string;
  technicianId?: string | null;
  title: string;
  description: string;
  status: JobStatus;
  priority: JobPriority;
  scheduledAt?: Date | null;
  completedAt?: Date | null;
  createdAt: Date;
}
