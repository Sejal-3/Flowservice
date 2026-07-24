export type TechnicianStatus = 'AVAILABLE' | 'ON_JOB' | 'OFFLINE';

export interface Technician {
  id: string;
  name: string;
  phone: string;
  status: TechnicianStatus;
  createdAt: Date;
}
