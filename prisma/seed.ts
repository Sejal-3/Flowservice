import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Cleaning up existing multi-tenant database records...');
  await prisma.technicianLocation.deleteMany();
  await prisma.reminder.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.job.deleteMany();
  await prisma.technician.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.location.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  const defaultPasswordHash = await bcrypt.hash('password123', 10);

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

  console.log('Seeding Locations for Tenant 1...');
  const loc1 = await prisma.location.create({
    data: {
      city: 'Delhi NCR',
      area: 'Sector 4, Rohini',
      pincode: '110085',
      organizationId: org1.id,
    },
  });

  const loc2 = await prisma.location.create({
    data: {
      city: 'Delhi NCR',
      area: 'Vasant Kunj',
      pincode: '110070',
      organizationId: org1.id,
    },
  });

  const loc3 = await prisma.location.create({
    data: {
      city: 'Delhi NCR',
      area: 'Indirapuram',
      pincode: '201014',
      organizationId: org1.id,
    },
  });

  console.log('Seeding Tenant 1 (Apex Water) Data...');
  const admin1 = await prisma.user.create({
    data: {
      name: 'Apex Admin Staff',
      email: 'admin@apexwater.com',
      password: defaultPasswordHash,
      role: 'ADMIN',
      organizationId: org1.id,
    },
  });

  const techUser1 = await prisma.user.create({
    data: {
      name: 'Alex Johnson',
      email: 'alex@apexwater.com',
      password: defaultPasswordHash,
      role: 'TECHNICIAN',
      organizationId: org1.id,
    },
  });

  const tech1 = await prisma.technician.create({
    data: {
      userId: techUser1.id,
      name: techUser1.name,
      phone: '+91 98765 43210',
      status: 'AVAILABLE',
      active: true,
      organizationId: org1.id,
    },
  });

  // Assign area coverage to Alex
  await prisma.technicianLocation.createMany({
    data: [
      { technicianId: tech1.id, locationId: loc1.id },
      { technicianId: tech1.id, locationId: loc2.id },
    ],
  });

  const customer1 = await prisma.customer.create({
    data: {
      name: 'Green Villa Residency',
      phone: '+91 98765 00001',
      email: 'contact@greenvilla.com',
      address: '742 Evergreen Terrace, Sector 4',
      serviceType: 'RO Water Purifier',
      notes: '6-Month membrane check due',
      locationId: loc1.id,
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
  const loc4 = await prisma.location.create({
    data: {
      city: 'Mumbai',
      area: 'Andheri West',
      pincode: '400053',
      organizationId: org2.id,
    },
  });

  const admin2 = await prisma.user.create({
    data: {
      name: 'Metro AC Manager',
      email: 'admin@metroac.com',
      password: defaultPasswordHash,
      role: 'ADMIN',
      organizationId: org2.id,
    },
  });

  const techUser2 = await prisma.user.create({
    data: {
      name: 'Rahul Sharma',
      email: 'rahul@metroac.com',
      password: defaultPasswordHash,
      role: 'TECHNICIAN',
      organizationId: org2.id,
    },
  });

  const tech2 = await prisma.technician.create({
    data: {
      userId: techUser2.id,
      name: techUser2.name,
      phone: '+91 98765 44444',
      status: 'AVAILABLE',
      active: true,
      organizationId: org2.id,
    },
  });

  await prisma.technicianLocation.create({
    data: {
      technicianId: tech2.id,
      locationId: loc4.id,
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      name: 'Horizon Shopping Mall',
      phone: '+91 98765 99999',
      email: 'facility@horizon.com',
      address: '404 Commerce Boulevard',
      serviceType: 'AC Maintenance',
      notes: 'Chiller unit annual overhaul',
      locationId: loc4.id,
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

  console.log('Multi-tenant Database seeded successfully with Locations!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
