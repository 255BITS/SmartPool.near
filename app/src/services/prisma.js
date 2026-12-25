import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

// Prisma 7 connects through a driver adapter. The adapter opens its pool on
// the first query. Prisma 5 gave up on a connection after 5 seconds; pg would
// wait forever by default.
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
});

export const prisma = new PrismaClient({ adapter });
