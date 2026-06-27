import { prisma } from "../src/lib/prisma.js";

async function main() {
  await prisma.user.updateMany({
    where: {
      email: {
        in: ["liam.neeson@example.com", "emma.watson@example.com"]
      }
    },
    data: {
      role: "ADMIN"
    }
  });
  console.log("Updated Liam and Emma to ADMIN");
}

main().catch(console.error).finally(() => prisma.$disconnect());
