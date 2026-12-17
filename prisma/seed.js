import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/config/prisma.js";

try {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD)
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD are required to seed the initial admin",
    );
  const adminPasswordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
  const admin = await prisma.admin.upsert({
    where: { email: process.env.ADMIN_EMAIL.toLowerCase() },
    update: {},
    create: {
      name: process.env.ADMIN_NAME || "System Administrator",
      email: process.env.ADMIN_EMAIL.toLowerCase(),
      passwordHash: adminPasswordHash,
    },
  });
  console.info(`Initial admin ensured for ${process.env.ADMIN_EMAIL}`);

  const branchUsername = process.env.NORTH_BRANCH_USERNAME || "north-branch";
  const branchPassword = process.env.NORTH_BRANCH_PASSWORD || "sample123";
  const branchPasswordHash = await bcrypt.hash(branchPassword, 12);
  await prisma.branch.upsert({
    where: { username: branchUsername },
    update: {
      adminId: admin.id,
      name: "North Branch",
      code: "NORTH-01",
      passwordHash: branchPasswordHash,
    },
    create: {
      adminId: admin.id,
      name: "North Branch",
      code: "NORTH-01",
      username: branchUsername,
      passwordHash: branchPasswordHash,
    },
  });
  console.info(`North Branch ensured for ${branchUsername}`);
} finally {
  await prisma.$disconnect();
}
