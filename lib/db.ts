import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

function createPrisma() {
  const dbPath = path.join(process.cwd(), "prisma/dev.db");
  const adapter = new PrismaBetterSqlite3({ url: dbPath });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return new PrismaClient({ adapter } as any);
}

// 개발 환경에서 globalThis 캐시를 버리고 항상 새 클라이언트를 생성해 스키마 변경이 즉시 반영되도록 한다
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = createPrisma();
}

export const prisma = globalForPrisma.prisma ?? createPrisma();
