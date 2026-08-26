export interface Location {
  id: string;
  city: string;
  area: string;
  pincode: string;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LocationWithCounts extends Location {
  _count?: {
    customers: number;
    technicians: number;
  };
}
