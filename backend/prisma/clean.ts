import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function cleanAndReset() {
  console.log('[Clean] Removing all dummy data and keeping only specified accounts...');

  // 1. Delete transactional & audit records
  const h = await prisma.assetHistory.deleteMany({});
  console.log(`Cleared history logs: ${h.count}`);

  const a = await prisma.assetAssignment.deleteMany({});
  console.log(`Cleared assignments: ${a.count}`);

  // 2. Delete physical assets
  const ast = await prisma.asset.deleteMany({});
  console.log(`Cleared assets: ${ast.count}`);

  // 3. Delete employees
  const emp = await prisma.employee.deleteMany({});
  console.log(`Cleared employees: ${emp.count}`);

  // 4. Ensure roles exist
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: {
      name: 'ADMIN',
      description: 'System Administrator with complete governance and inventory control',
    },
  });

  const managerRole = await prisma.role.upsert({
    where: { name: 'ASSET_MANAGER' },
    update: {},
    create: {
      name: 'ASSET_MANAGER',
      description: 'Asset Manager handling assignments, returns, grading and custody',
    },
  });

  await prisma.role.upsert({
    where: { name: 'EMPLOYEE' },
    update: {},
    create: {
      name: 'EMPLOYEE',
      description: 'Employee role',
    },
  });

  // 5. Allowed accounts
  const allowedEmails = [
    'admin@gmail.com',
    'admin2@gmail.com',
    'admin3@gmail.com',
    'manager@gmail.com',
    'manager2@gmail.com',
    'manager3@gmail.com',
  ];

  // Delete any other users
  const deletedUsers = await prisma.user.deleteMany({
    where: {
      email: {
        notIn: allowedEmails,
      },
    },
  });
  console.log(`Cleared extra users: ${deletedUsers.count}`);

  // 6. Upsert the 6 required users with correct passwords
  const usersToSeed = [
    { email: 'admin@gmail.com', pass: 'Admin@123', first: 'System', last: 'Admin', roleId: adminRole.id },
    { email: 'admin2@gmail.com', pass: 'Admin2@123', first: 'Admin', last: 'Two', roleId: adminRole.id },
    { email: 'admin3@gmail.com', pass: 'Admin3@123', first: 'Admin', last: 'Three', roleId: adminRole.id },
    { email: 'manager@gmail.com', pass: 'Manager@123', first: 'Asset', last: 'Manager', roleId: managerRole.id },
    { email: 'manager2@gmail.com', pass: 'Manager2@123', first: 'Manager', last: 'Two', roleId: managerRole.id },
    { email: 'manager3@gmail.com', pass: 'Manager3@123', first: 'Manager', last: 'Three', roleId: managerRole.id },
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

  console.log('[Clean] Successfully retained ONLY the 6 requested accounts with clean database!');
}

cleanAndReset()
  .catch((e) => {
    console.error('Error during cleanup:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
