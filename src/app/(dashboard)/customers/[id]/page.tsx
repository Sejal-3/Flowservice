import { getCustomerById } from '@/modules/customers/actions';
import { CustomerDetail, CustomerDetailWithRelations } from '@/modules/customers/components/customer-detail';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface CustomerDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function CustomerDetailPage({ params }: CustomerDetailPageProps) {
  const { id } = await params;
  const result = await getCustomerById(id);

  if (!result.success || !result.data) {
    notFound();
  }

  const customer = result.data as unknown as CustomerDetailWithRelations;

  return (
    <div className="max-w-7xl mx-auto">
      <CustomerDetail customer={customer} />
    </div>
  );
}
