import { Location } from '@/modules/locations/types';

export type TechnicianStatus = 'AVAILABLE' | 'ON_JOB' | 'OFFLINE';

export interface Technician {
  id: string;
  userId: string;
  name: string;
  phone: string;
  status: TechnicianStatus;
  active: boolean;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
  user?: {
    email: string;
  };
  locations?: Array<{
    location: Location;
  }>;
}
