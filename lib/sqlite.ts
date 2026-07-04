import Database from "better-sqlite3";
import path from "path";

const globalForDb = globalThis as unknown as { db: Database.Database };

function openDb() {
  const dbPath = path.join(process.cwd(), "prisma/dev.db");
  return new Database(dbPath);
}

export const db: Database.Database = globalForDb.db ?? openDb();
if (process.env.NODE_ENV !== "production") globalForDb.db = db;
