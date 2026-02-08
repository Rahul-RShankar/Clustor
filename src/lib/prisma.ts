let PrismaClient;
let mockPrisma;

try {
  const prismaClientModule = require('@prisma/client');
  PrismaClient = prismaClientModule.PrismaClient;
} catch (e) {
  console.warn("PrismaClient not found, using mock fallback.");
  mockPrisma = require('./prisma-mock').mockPrisma;
}

const prismaClientSingleton = () => {
  return PrismaClient ? new PrismaClient() : mockPrisma;
}

declare global {
  var prisma: any
}

const prisma = globalThis.prisma ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma
