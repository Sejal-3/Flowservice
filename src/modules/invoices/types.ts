import { InvoiceStatus } from '@prisma/client';
import { Customer } from '@/modules/customers/types';
import { Job } from '@/modules/jobs/types';

export interface InvoiceWithRelations {
  id: string;
  number: string;
  amount: number;
  tax: number;
  total: number;
  status: InvoiceStatus;
  jobId: string;
  job: Job;
  customerId: string;
  customer: Customer;
  dueDate: Date;
  paidAt: Date | null;
  createdAt: Date;
}
