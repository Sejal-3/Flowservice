export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string;
  serviceType: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}
