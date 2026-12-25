import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { defineConfig } from 'prisma/config';

// Prisma 7 no longer reads .env by itself.
if (existsSync('.env')) loadEnvFile('.env');

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Not env('DATABASE_URL'): that throws in the image build, where only
  // `prisma generate` runs and no database is configured.
  datasource: { url: process.env.DATABASE_URL },
});
