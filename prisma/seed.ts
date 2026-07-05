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
    { name: "프로젝트 킥오프 & 착수보고",        phase: "기획", assignee: "김서준", priority: "높음", status: "done",  progress: 100, startDate: "2026-06-22", endDate: "2026-06-26", description: "프로젝트 공식 착수를 선언하고 주요 이해관계자에게 프로젝트 목표, 일정, 범위를 공유하는 킥오프 미팅 및 착수보고서를 작성합니다." },
    { name: "요구사항 수집 & 이해관계자 인터뷰",  phase: "분석", assignee: "이지우", priority: "높음", status: "delay", progress: 80,  startDate: "2026-06-25", endDate: "2026-07-02", description: "현업 담당자 및 주요 이해관계자를 대상으로 인터뷰를 진행하고, AS-IS/TO-BE 분석을 통해 핵심 요구사항을 수집합니다." },
    { name: "요구사항 정의서 작성",               phase: "분석", assignee: "이지우", priority: "높음", status: "doing", progress: 55,  startDate: "2026-07-01", endDate: "2026-07-10", description: "수집된 요구사항을 기능/비기능으로 분류하고 RFP 항목과 매핑하여 요구사항 정의서를 작성합니다. 고객 검토 및 확정 절차를 포함합니다." },
    { name: "정보구조 설계 (IA)",                phase: "설계", assignee: "박하은", priority: "보통", status: "doing", progress: 20,  startDate: "2026-07-03", endDate: "2026-07-09", description: "서비스 전체의 메뉴 구조와 콘텐츠 체계를 정의하는 IA 설계를 수행합니다. 사용자 관점의 내비게이션 흐름과 정보 계층을 명확히 합니다." },
    { name: "화면 설계 & 프로토타입",             phase: "설계", assignee: "박하은", priority: "보통", status: "todo",  progress: 0,   startDate: "2026-07-08", endDate: "2026-07-18", description: "IA 기반으로 주요 화면의 와이어프레임을 작성하고 인터랙티브 프로토타입을 제작하여 고객 리뷰를 진행합니다." },
    { name: "DB 모델링 & ERD 정의",              phase: "설계", assignee: "최도윤", priority: "보통", status: "todo",  progress: 0,   startDate: "2026-07-09", endDate: "2026-07-16", description: "시스템 요구사항을 기반으로 데이터베이스 논리/물리 모델을 설계하고 ERD를 작성합니다. 성능 및 확장성을 고려한 인덱스 전략도 수립합니다." },
    { name: "퍼블리싱 & 공통 컴포넌트",          phase: "개발", assignee: "정유나", priority: "낮음", status: "todo",  progress: 0,   startDate: "2026-07-13", endDate: "2026-07-24", description: "디자인 시안을 기반으로 HTML/CSS 퍼블리싱을 수행하고, 버튼·모달·테이블 등 공통 UI 컴포넌트를 개발합니다." },
    { name: "백엔드 API 개발",                   phase: "개발", assignee: "최도윤", priority: "높음", status: "todo",  progress: 0,   startDate: "2026-07-15", endDate: "2026-07-25", description: "화면 설계서 기준으로 RESTful API를 설계·개발합니다. 인증/인가, 공통 응답 포맷, 에러 핸들링 등 공통 기반을 포함합니다." },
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
        description: t.description,
      },
    });
  }

  console.log("Seed complete:", project.name, "/ tasks:", tasks.length);
}

main().finally(() => prisma.$disconnect());
