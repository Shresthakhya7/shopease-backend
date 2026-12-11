import { prisma } from "./prisma";

async function testDatabase() {
  try {
    await prisma.$connect();

    const result = await prisma.$queryRaw`SELECT 1`;

    console.log("Database connected successfully!");
    console.log(result);
  } catch (error) {
    console.error("Database connection failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testDatabase();