import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await (prisma as any).user.createMany({
    data: [
      {
        email: 'alice@test.com',
        name: 'Alice',
        country: 'IN',
        signupDate: new Date('2026-01-01'),
      },
      {
        email: 'bob@test.com',
        name: 'Bob',
        country: 'IN',
        signupDate: new Date('2026-03-01'),
      },
      {
        email: 'charlie@test.com',
        name: 'Charlie',
        country: 'US',
        signupDate: new Date('2026-04-01'),
      },
      {
        email: 'diana@test.com',
        name: 'Diana',
        country: 'IN',
        signupDate: new Date('2025-12-01'),
      },
      {
        email: 'eve@test.com',
        name: 'Eve',
        country: 'UK',
        signupDate: new Date('2026-02-01'),
      },
    ],
    skipDuplicates: true,
  });
  console.log('✅ Users seeded');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
