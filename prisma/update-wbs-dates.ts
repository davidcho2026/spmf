import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";

const adapter = new PrismaBetterSqlite3({ url: path.join(process.cwd(), "prisma/dev.db") });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter } as any);

// d("07-01") → new Date("2026-07-01")
const d = (mmdd: string) => new Date(`2026-${mmdd}`);

const updates: {
  id: string;
  data: {
    progress: number;
    startDate: Date | null;
    endDate: Date | null;
    planStartDate: Date | null;
    planEndDate: Date | null;
  };
}[] = [
  // ── 착수 ─────────────────────────────────────────
  { id: "wbs-1-1", data: { progress: 100, startDate: d("07-01"), endDate: d("07-02"), planStartDate: d("07-01"), planEndDate: d("07-02") } },
  { id: "wbs-1-2", data: { progress: 100, startDate: d("07-01"), endDate: d("07-07"), planStartDate: d("07-01"), planEndDate: d("07-07") } },

  // ── 분석 ─────────────────────────────────────────
  { id: "wbs-2-1", data: { progress: 100, startDate: d("07-01"), endDate: d("07-07"), planStartDate: d("07-01"), planEndDate: d("07-07") } },
  { id: "wbs-2-2", data: { progress: 60,  startDate: d("07-06"), endDate: d("07-24"), planStartDate: d("07-06"), planEndDate: d("07-18") } },
  { id: "wbs-2-3", data: { progress: 0,   startDate: d("07-20"), endDate: d("08-14"), planStartDate: d("07-20"), planEndDate: d("08-07") } },

  // ── 설계 ─────────────────────────────────────────
  { id: "wbs-3-1", data: { progress: 20,  startDate: d("07-06"), endDate: d("07-31"), planStartDate: d("07-06"), planEndDate: d("07-25") } },
  { id: "wbs-3-2", data: { progress: 0,   startDate: d("07-28"), endDate: d("08-28"), planStartDate: d("07-28"), planEndDate: d("08-21") } },
  { id: "wbs-3-3", data: { progress: 0,   startDate: d("08-03"), endDate: d("08-22"), planStartDate: d("08-03"), planEndDate: d("08-22") } },
  { id: "wbs-3-4", data: { progress: 0,   startDate: d("08-17"), endDate: d("09-04"), planStartDate: d("08-17"), planEndDate: d("09-04") } },

  // ── 개발 ─────────────────────────────────────────
  { id: "wbs-4-1", data: { progress: 0,   startDate: d("09-01"), endDate: d("09-30"), planStartDate: d("09-01"), planEndDate: d("09-30") } },
  { id: "wbs-4-2", data: { progress: 0,   startDate: d("09-07"), endDate: d("10-16"), planStartDate: d("09-07"), planEndDate: d("10-16") } },
  { id: "wbs-4-3", data: { progress: 0,   startDate: d("10-05"), endDate: d("11-06"), planStartDate: d("10-05"), planEndDate: d("11-06") } },
  { id: "wbs-4-4", data: { progress: 0,   startDate: d("10-19"), endDate: d("11-13"), planStartDate: d("10-19"), planEndDate: d("11-13") } },

  // ── 테스트 ────────────────────────────────────────
  { id: "wbs-5-1", data: { progress: 0,   startDate: d("11-02"), endDate: d("11-13"), planStartDate: d("11-02"), planEndDate: d("11-13") } },
  { id: "wbs-5-2", data: { progress: 0,   startDate: d("11-10"), endDate: d("11-27"), planStartDate: d("11-10"), planEndDate: d("11-27") } },
  { id: "wbs-5-3", data: { progress: 0,   startDate: d("11-24"), endDate: d("12-05"), planStartDate: d("11-24"), planEndDate: d("12-05") } },

  // ── 오픈 및 안정화 ──────────────────────────────────
  { id: "wbs-6-1", data: { progress: 0,   startDate: d("12-01"), endDate: d("12-12"), planStartDate: d("12-01"), planEndDate: d("12-12") } },
  { id: "wbs-6-2", data: { progress: 0,   startDate: d("12-15"), endDate: d("12-19"), planStartDate: d("12-15"), planEndDate: d("12-19") } },
  { id: "wbs-6-3", data: { progress: 0,   startDate: d("12-18"), endDate: d("12-31"), planStartDate: d("12-18"), planEndDate: d("12-31") } },
];

async function main() {
  for (const { id, data } of updates) {
    await prisma.wBSItem.update({ where: { id }, data });
  }
  console.log(`Updated ${updates.length} WBS items.`);
}

main().finally(() => prisma.$disconnect());
