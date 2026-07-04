import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";

const adapter = new PrismaBetterSqlite3({ url: path.join(process.cwd(), "prisma/dev.db") });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  const projectId = "seed-project-1";

  // 1단계 상위 항목
  const phases = [
    { id: "wbs-1", code: "1", name: "착수", level: 1, sort: 0, status: "done",  progress: 100 },
    { id: "wbs-2", code: "2", name: "분석", level: 1, sort: 10, status: "delay", progress: 75  },
    { id: "wbs-3", code: "3", name: "설계", level: 1, sort: 20, status: "doing", progress: 20  },
    { id: "wbs-4", code: "4", name: "개발", level: 1, sort: 30, status: "todo",  progress: 0   },
    { id: "wbs-5", code: "5", name: "테스트", level: 1, sort: 40, status: "todo", progress: 0  },
    { id: "wbs-6", code: "6", name: "오픈 및 안정화", level: 1, sort: 50, status: "todo", progress: 0 },
  ];

  // 2단계 세부 항목 (parentId → phase.id)
  const details = [
    // 착수
    { id:"wbs-1-1", parentId:"wbs-1", code:"1.1", name:"프로젝트 킥오프",     level:2, sort:1,  phase:"착수", assignee:"김서준", priority:"높음", status:"done",  progress:100, start:"2026-06-22", end:"2026-06-23" },
    { id:"wbs-1-2", parentId:"wbs-1", code:"1.2", name:"착수 보고서 작성",     level:2, sort:2,  phase:"착수", assignee:"김서준", priority:"높음", status:"done",  progress:100, start:"2026-06-24", end:"2026-06-26" },
    // 분석
    { id:"wbs-2-1", parentId:"wbs-2", code:"2.1", name:"이해관계자 인터뷰",   level:2, sort:11, phase:"분석", assignee:"이지우", priority:"높음", status:"done",  progress:100, start:"2026-06-25", end:"2026-06-28" },
    { id:"wbs-2-2", parentId:"wbs-2", code:"2.2", name:"현행 시스템 분석",    level:2, sort:12, phase:"분석", assignee:"이지우", priority:"높음", status:"delay", progress:70,  start:"2026-06-27", end:"2026-07-02" },
    { id:"wbs-2-3", parentId:"wbs-2", code:"2.3", name:"요구사항 정의서 작성", level:2, sort:13, phase:"분석", assignee:"이지우", priority:"높음", status:"doing", progress:55,  start:"2026-07-01", end:"2026-07-10" },
    // 설계
    { id:"wbs-3-1", parentId:"wbs-3", code:"3.1", name:"정보구조 설계 (IA)",  level:2, sort:21, phase:"설계", assignee:"박하은", priority:"보통", status:"doing", progress:20,  start:"2026-07-03", end:"2026-07-09" },
    { id:"wbs-3-2", parentId:"wbs-3", code:"3.2", name:"화면 설계 & UX",      level:2, sort:22, phase:"설계", assignee:"박하은", priority:"보통", status:"todo",  progress:0,   start:"2026-07-08", end:"2026-07-18" },
    { id:"wbs-3-3", parentId:"wbs-3", code:"3.3", name:"DB 모델링 & ERD",     level:2, sort:23, phase:"설계", assignee:"최도윤", priority:"보통", status:"todo",  progress:0,   start:"2026-07-09", end:"2026-07-16" },
    { id:"wbs-3-4", parentId:"wbs-3", code:"3.4", name:"API 인터페이스 설계", level:2, sort:24, phase:"설계", assignee:"최도윤", priority:"보통", status:"todo",  progress:0,   start:"2026-07-14", end:"2026-07-18" },
    // 개발
    { id:"wbs-4-1", parentId:"wbs-4", code:"4.1", name:"공통 컴포넌트 퍼블리싱", level:2, sort:31, phase:"개발", assignee:"정유나", priority:"낮음", status:"todo", progress:0, start:"2026-07-13", end:"2026-07-24" },
    { id:"wbs-4-2", parentId:"wbs-4", code:"4.2", name:"백엔드 API 개발",       level:2, sort:32, phase:"개발", assignee:"최도윤", priority:"높음", status:"todo", progress:0, start:"2026-07-15", end:"2026-07-25" },
    { id:"wbs-4-3", parentId:"wbs-4", code:"4.3", name:"프론트엔드 화면 개발",  level:2, sort:33, phase:"개발", assignee:"정유나", priority:"높음", status:"todo", progress:0, start:"2026-07-21", end:"2026-08-05" },
    { id:"wbs-4-4", parentId:"wbs-4", code:"4.4", name:"연계 및 배치 개발",    level:2, sort:34, phase:"개발", assignee:"최도윤", priority:"보통", status:"todo", progress:0, start:"2026-07-28", end:"2026-08-08" },
    // 테스트
    { id:"wbs-5-1", parentId:"wbs-5", code:"5.1", name:"단위 테스트",   level:2, sort:41, phase:"테스트", assignee:"이지우", priority:"보통", status:"todo", progress:0, start:"2026-08-06", end:"2026-08-13" },
    { id:"wbs-5-2", parentId:"wbs-5", code:"5.2", name:"통합 테스트",   level:2, sort:42, phase:"테스트", assignee:"이지우", priority:"보통", status:"todo", progress:0, start:"2026-08-12", end:"2026-08-21" },
    { id:"wbs-5-3", parentId:"wbs-5", code:"5.3", name:"UAT 및 검수",  level:2, sort:43, phase:"테스트", assignee:"김서준", priority:"높음", status:"todo", progress:0, start:"2026-08-20", end:"2026-08-29" },
    // 오픈
    { id:"wbs-6-1", parentId:"wbs-6", code:"6.1", name:"운영 이관",   level:2, sort:51, phase:"오픈", assignee:"김서준", priority:"높음", status:"todo", progress:0, start:"2026-09-01", end:"2026-09-10" },
    { id:"wbs-6-2", parentId:"wbs-6", code:"6.2", name:"오픈",        level:2, sort:52, phase:"오픈", assignee:"김서준", priority:"높음", status:"todo", progress:0, start:"2026-09-11", end:"2026-09-15" },
    { id:"wbs-6-3", parentId:"wbs-6", code:"6.3", name:"안정화 지원", level:2, sort:53, phase:"오픈", assignee:"박하은", priority:"보통", status:"todo", progress:0, start:"2026-09-15", end:"2026-09-30" },
  ];

  for (const p of phases) {
    await prisma.wBSItem.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id, projectId, parentId: null,
        code: p.code, name: p.name, level: p.level,
        priority: "보통", status: p.status, progress: p.progress,
        sortOrder: p.sort,
      },
    });
  }

  for (const d of details) {
    await prisma.wBSItem.upsert({
      where: { id: d.id },
      update: {},
      create: {
        id: d.id, projectId, parentId: d.parentId,
        code: d.code, name: d.name, level: d.level,
        phase: d.phase, assignee: d.assignee, priority: d.priority,
        status: d.status, progress: d.progress,
        startDate: new Date(d.start), endDate: new Date(d.end),
        sortOrder: d.sort,
      },
    });
  }

  console.log("WBS seed complete:", phases.length, "phases,", details.length, "details");
}

main().finally(() => prisma.$disconnect());
