import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Cleaning up existing database records...');
  await prisma.job.deleteMany();
  await prisma.technician.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  console.log('Seeding Users...');
  const adminUser = await prisma.user.create({
    data: {
      name: 'Admin Manager',
      email: 'admin@fsm.com',
      role: 'ADMIN',
    },
  });

  const techUser1 = await prisma.user.create({
    data: {
      name: 'Alex Johnson',
      email: 'alex@fsm.com',
      role: 'TECHNICIAN',
    },
  });

  const techUser2 = await prisma.user.create({
    data: {
      name: 'Rahul Sharma',
      email: 'rahul@fsm.com',
      role: 'TECHNICIAN',
    },
  });

  console.log('Seeding Technicians...');
  const tech1 = await prisma.technician.create({
    data: {
      userId: techUser1.id,
      name: techUser1.name,
      phone: '+1 555-0101',
      status: 'AVAILABLE',
    },
  });

  const tech2 = await prisma.technician.create({
    data: {
      userId: techUser2.id,
      name: techUser2.name,
      phone: '+1 555-0102',
      status: 'ON_JOB',
    },
  });

  console.log('Seeding Customers...');
  const customer1 = await prisma.customer.create({
    data: {
      name: 'Green Villa Residency',
      phone: '+1 555-0199',
      email: 'contact@greenvilla.com',
      address: '742 Evergreen Terrace, Sector 4',
      serviceType: 'RO Water Purifier',
      notes: 'Requires 6-month filter replacement check',
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      name: 'Apex Commercial Complex',
      phone: '+1 555-0288',
      email: 'maintenance@apex.com',
      address: '100 Business Park Drive, Suite 200',
      serviceType: 'AC Maintenance',
      notes: 'Central AC cooling check',
    },
  });

  console.log('Seeding Jobs...');
  await prisma.job.create({
    data: {
      title: 'RO Water Filter Replacement',
      description: 'Customer reported low water flow in main purifier unit.',
      serviceType: 'RO Water Purifier',
      priority: 'HIGH',
      status: 'ASSIGNED',
      customerId: customer1.id,
      technicianId: tech1.id,
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
    },
  });

  await prisma.job.create({
    data: {
      title: 'AC Quarterly Service',
      description: 'Standard preventive maintenance and filter washing.',
      serviceType: 'AC Maintenance',
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      customerId: customer2.id,
      technicianId: tech2.id,
      scheduledAt: new Date(),
    },
  });

  await prisma.job.create({
    data: {
      title: 'RO TDS Calibration',
      description: 'Water taste issue check and membrane cleaning.',
      serviceType: 'RO Water Purifier',
      priority: 'LOW',
      status: 'COMPLETED',
      customerId: customer1.id,
      technicianId: tech1.id,
      completedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
    },
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
