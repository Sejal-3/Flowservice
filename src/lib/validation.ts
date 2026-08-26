import { z } from 'zod';

export const customerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  serviceType: z.string().min(2, 'Please select a service type'),
  notes: z.string().optional(),
});

export const technicianSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  email: z.string().email('Invalid email address'),
});

export const jobSchema = z.object({
  customerId: z.string().min(1, 'Please select a customer'),
  title: z.string().min(3, 'Service title must be at least 3 characters'),
  description: z.string().min(5, 'Problem description must be at least 5 characters'),
  serviceType: z.string().min(2, 'Service type is required'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
});

export const locationSchema = z.object({
  city: z.string().min(2, 'City name is required'),
  area: z.string().min(2, 'Area/Locality name is required'),
  pincode: z.string().min(3, 'Pincode must be at least 3 characters'),
});
