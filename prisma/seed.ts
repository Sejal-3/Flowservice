import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Cleaning up existing multi-tenant database records...');
  await prisma.reminder.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.job.deleteMany();
  await prisma.technician.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  console.log('Seeding Organizations...');
  const org1 = await prisma.organization.create({
    data: {
      name: 'Apex Water Purifiers Co.',
      slug: 'apex-water',
    },
  });

  const org2 = await prisma.organization.create({
    data: {
      name: 'Metro AC & Climate Care',
      slug: 'metro-ac',
    },
  });

  console.log('Seeding Tenant 1 (Apex Water) Data...');
  const admin1 = await prisma.user.create({
    data: {
      name: 'Apex Admin Staff',
      email: 'admin@apexwater.com',
      role: 'ADMIN',
      organizationId: org1.id,
    },
  });

  const techUser1 = await prisma.user.create({
    data: {
      name: 'Alex Johnson',
      email: 'alex@apexwater.com',
      role: 'TECHNICIAN',
      organizationId: org1.id,
    },
  });

  const tech1 = await prisma.technician.create({
    data: {
      userId: techUser1.id,
      name: techUser1.name,
      phone: '+1 555-0101',
      status: 'AVAILABLE',
      organizationId: org1.id,
    },
  });

  const customer1 = await prisma.customer.create({
    data: {
      name: 'Green Villa Residency',
      phone: '+1 555-0199',
      email: 'contact@greenvilla.com',
      address: '742 Evergreen Terrace, Sector 4',
      serviceType: 'RO Water Purifier',
      notes: '6-Month membrane check due',
      organizationId: org1.id,
    },
  });

  await prisma.job.create({
    data: {
      title: 'RO Filter & TDS Calibration',
      description: 'Filter replacement and TDS water safety check.',
      serviceType: 'RO Water Purifier',
      priority: 'HIGH',
      status: 'ASSIGNED',
      customerId: customer1.id,
      technicianId: tech1.id,
      scheduledAt: new Date(),
      organizationId: org1.id,
    },
  });

  console.log('Seeding Tenant 2 (Metro AC) Data...');
  const admin2 = await prisma.user.create({
    data: {
      name: 'Metro AC Manager',
      email: 'admin@metroac.com',
      role: 'ADMIN',
      organizationId: org2.id,
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      name: 'Horizon Shopping Mall',
      phone: '+1 555-0999',
      email: 'facility@horizon.com',
      address: '404 Commerce Boulevard',
      serviceType: 'AC Maintenance',
      notes: 'Chiller unit annual overhaul',
      organizationId: org2.id,
    },
  });

  await prisma.job.create({
    data: {
      title: 'Central AC Duct Cleaning',
      description: 'Complete quarterly duct washing and refrigerant top up.',
      serviceType: 'AC Maintenance',
      priority: 'URGENT',
      status: 'PENDING',
      customerId: customer2.id,
      organizationId: org2.id,
    },
  });

  console.log('Multi-tenant Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
