import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";

const adapter = new PrismaBetterSqlite3({ url: path.join(process.cwd(), "prisma/dev.db") });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  const project = await prisma.project.upsert({
    where: { id: "seed-project-1" },
    update: {},
    create: {
      id: "seed-project-1",
      name: "차세대 포털 구축",
      description: "2026년 차세대 포털 시스템 구축 프로젝트",
      status: "진행중",
      startDate: new Date("2026-06-22"),
      endDate: new Date("2026-09-30"),
    },
  });

  const tasks = [
    { name: "프로젝트 킥오프 & 착수보고",        phase: "기획", assignee: "김서준", priority: "높음", status: "done",  progress: 100, startDate: "2026-06-22", endDate: "2026-06-26" },
    { name: "요구사항 수집 & 이해관계자 인터뷰",  phase: "분석", assignee: "이지우", priority: "높음", status: "delay", progress: 80,  startDate: "2026-06-25", endDate: "2026-07-02" },
    { name: "요구사항 정의서 작성",               phase: "분석", assignee: "이지우", priority: "높음", status: "doing", progress: 55,  startDate: "2026-07-01", endDate: "2026-07-10" },
    { name: "정보구조 설계 (IA)",                phase: "설계", assignee: "박하은", priority: "보통", status: "doing", progress: 20,  startDate: "2026-07-03", endDate: "2026-07-09" },
    { name: "화면 설계 & 프로토타입",             phase: "설계", assignee: "박하은", priority: "보통", status: "todo",  progress: 0,   startDate: "2026-07-08", endDate: "2026-07-18" },
    { name: "DB 모델링 & ERD 정의",              phase: "설계", assignee: "최도윤", priority: "보통", status: "todo",  progress: 0,   startDate: "2026-07-09", endDate: "2026-07-16" },
    { name: "퍼블리싱 & 공통 컴포넌트",          phase: "개발", assignee: "정유나", priority: "낮음", status: "todo",  progress: 0,   startDate: "2026-07-13", endDate: "2026-07-24" },
    { name: "백엔드 API 개발",                   phase: "개발", assignee: "최도윤", priority: "높음", status: "todo",  progress: 0,   startDate: "2026-07-15", endDate: "2026-07-25" },
  ];

  for (let i = 0; i < tasks.length; i++) {
    const t = tasks[i];
    await prisma.task.upsert({
      where: { id: `seed-task-${i + 1}` },
      update: {},
      create: {
        id: `seed-task-${i + 1}`,
        projectId: project.id,
        code: `TASK-${String(i + 1).padStart(3, "0")}`,
        name: t.name,
        phase: t.phase,
        assignee: t.assignee,
        priority: t.priority,
        status: t.status,
        progress: t.progress,
        startDate: new Date(t.startDate),
        endDate: new Date(t.endDate),
      },
    });
  }

  console.log("Seed complete:", project.name, "/ tasks:", tasks.length);
}

main().finally(() => prisma.$disconnect());
