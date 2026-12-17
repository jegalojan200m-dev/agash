import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('[Seed] Setting up system roles and required user accounts...');

  // 1. System Roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: { description: 'System Administrator with complete governance and inventory control' },
    create: {
      name: 'ADMIN',
      description: 'System Administrator with complete governance and inventory control',
    },
  });

  const managerRole = await prisma.role.upsert({
    where: { name: 'ASSET_MANAGER' },
    update: { description: 'Asset Manager handling assignments, returns, grading and custody' },
    create: {
      name: 'ASSET_MANAGER',
      description: 'Asset Manager handling assignments, returns, grading and custody',
    },
  });

  const employeeRole = await prisma.role.upsert({
    where: { name: 'EMPLOYEE' },
    update: { description: 'Employee: Receives company assets and views assigned assets' },
    create: {
      name: 'EMPLOYEE',
      description: 'Employee: Receives company assets and views assigned assets',
    },
  });

  // 2. The Required Accounts (Admin, Manager, and Employee)
  const usersToSeed = [
    { email: 'admin@gmail.com', pass: 'Admin@123', first: 'System', last: 'Administrator', roleId: adminRole.id },
    { email: 'admin2@gmail.com', pass: 'Admin2@123', first: 'Admin', last: 'Two', roleId: adminRole.id },
    { email: 'admin3@gmail.com', pass: 'Admin3@123', first: 'Admin', last: 'Three', roleId: adminRole.id },
    { email: 'manager@gmail.com', pass: 'Manager@123', first: 'Asset', last: 'Manager', roleId: managerRole.id },
    { email: 'manager2@gmail.com', pass: 'Manager2@123', first: 'Manager', last: 'Two', roleId: managerRole.id },
    { email: 'manager3@gmail.com', pass: 'Manager3@123', first: 'Manager', last: 'Three', roleId: managerRole.id },
    { email: 'agash@company.com', pass: 'Agash@123', first: 'Agash', last: 'Jeeva', roleId: employeeRole.id },
    { email: 'agash@gmail.com', pass: 'Agash@123', first: 'Agash', last: 'Jeeva', roleId: employeeRole.id },
  ];

  for (const u of usersToSeed) {
    const passwordHash = await bcrypt.hash(u.pass, 10);
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        passwordHash,
        firstName: u.first,
        lastName: u.last,
        roleId: u.roleId,
        status: 'ACTIVE',
      },
      create: {
        email: u.email,
        passwordHash,
        firstName: u.first,
        lastName: u.last,
        roleId: u.roleId,
        status: 'ACTIVE',
      },
    });
  }

  console.log(`[Seed]  Done! Only ${usersToSeed.length} user accounts and roles are configured.`);
}

main()
  .catch((e) => {
    console.error(' Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


  //Dont add dummy datas here!...