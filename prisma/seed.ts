import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'generated/prisma/client';
import { Role } from 'generated/prisma/enums';
import { PasswordUtil } from 'src/utils/password.util';

// prisma setup
const connectionString = process.env.DATABASE_URL;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const main = async () => {
  try {
    // Admin User
    const name = process.env.ADMIN_NAME ?? 'Admin';
    const email = process.env.ADMIN_EMAIL ?? 'admin@gmail.com';
    const password = process.env.ADMIN_PASSWORD ?? 'Admin@123';
    const passwordHash = await PasswordUtil.hash(password);

    // seeding admin user
    await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        name,
        email,
        passwordHash,
        role: Role.admin,
        isActive: true,
        isVerified: true,
      },
    });

    console.log('Seeded admin user');
  } catch (error) {
    console.error('Seeding failed', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
};

main();
