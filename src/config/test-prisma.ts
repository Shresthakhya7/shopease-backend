import { prisma } from "./prisma";


async function testPrisma() {
  try {
    const users = await prisma.user.findMany();

    console.log("Prisma connected successfully!");
    console.log("Users:", users);
  } catch (error) {
    console.error("Prisma connection failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testPrisma();
