import { cleanupUnreferencedFiles } from "../src/lib/files";
import { prisma } from "../src/lib/db";

const removed = await cleanupUnreferencedFiles();
console.log(`Removed ${removed} unreferenced file(s)`);
await prisma.$disconnect();
