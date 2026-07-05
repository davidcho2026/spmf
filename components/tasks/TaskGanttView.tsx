"use client";

import type { Task } from "@prisma/client";
import { computeTaskStatus } from "@/lib/taskStatus";

const COL = 28;

const BAR_SOLID: Record<string, string> = {
  done: "#16a37f", doing: "#4f46e5", todo: "#c2c8d2", delay: "#f5920b",
};
function hexToRgba(hex: string, a: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function buildDays(start: Date, count: number) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const dow = d.getDay();
    const isToday = d.toDateString() === today.toDateString();
    const isWeekend = dow === 0 || dow === 6;
    days.push({
      date: d,
      dnum: String(d.getDate()),
      dow: ["일", "월", "화", "수", "목", "금", "토"][dow],
      isToday, isWeekend,
      headBg: isToday ? "#fdecef" : isWeekend ? "#fafbfc" : "#fff",
      colBg: isToday ? "rgba(225,29,72,.04)" : isWeekend ? "rgba(15,23,42,.025)" : "transparent",
      dowColor: dow === 0 ? "#e11d48" : dow === 6 ? "#4f46e5" : "#aab0bd",
      numColor: isToday ? "#e11d48" : "#6b7180",
    });
  }
  return days;
}

function buildMonths(start: Date, count: number) {
  const months: { label: string; width: number }[] = [];
  let i = 0;
  while (i < count) {
    const d = new Date(start.getTime() + i * 86400000);
    const mo = d.getMonth();
    let span = 0;
    while (i + span < count) {
      const dd = new Date(start.getTime() + (i + span) * 86400000);
      if (dd.getMonth() !== mo) break;
      span++;
    }
    months.push({ label: `${mo + 1}월`, width: span * COL });
    i += span;
  }
  return months;
}

export function TaskGanttView({
  tasks,
  projectStartDate,
  projectEndDate,
}: {
  tasks: Task[];
  projectStartDate?: string | null;
  projectEndDate?: string | null;
}) {
  if (tasks.length === 0) {
    return <div className="px-7 pb-8 text-center py-16 text-sm" style={{ color: "#9298a8" }}>TASK가 없습니다.</div>;
  }

  // 프로젝트 전체 기간 기준, 없으면 task 날짜 범위 사용
  let minMs: number;
  let maxMs: number;
  if (projectStartDate && projectEndDate) {
    minMs = new Date(projectStartDate).getTime();
    maxMs = new Date(projectEndDate).getTime();
  } else {
    const allDates = tasks.flatMap((t) => [t.startDate, t.endDate]).filter(Boolean) as Date[];
    if (allDates.length === 0) return null;
    minMs = Math.min(...allDates.map((d) => new Date(d).getTime()));
    maxMs = Math.max(...allDates.map((d) => new Date(d).getTime()));
  }

  const START = new Date(minMs - 3 * 86400000);
  START.setHours(0, 0, 0, 0);
  const END = new Date(maxMs + 5 * 86400000);
  const N = Math.ceil((END.getTime() - START.getTime()) / 86400000);

  const days = buildDays(START, N);
  const months = buildMonths(START, N);
  const totalW = N * COL;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayOffset = Math.round((today.getTime() - START.getTime()) / 86400000);
  const todayLeft = todayOffset * COL;

  function taskBar(task: Task) {
    if (!task.startDate || !task.endDate) return null;
    const s = new Date(task.startDate); s.setHours(0, 0, 0, 0);
    const e = new Date(task.endDate); e.setHours(0, 0, 0, 0);
    const si = Math.max(0, Math.round((s.getTime() - START.getTime()) / 86400000));
    const ei = Math.min(N - 1, Math.round((e.getTime() - START.getTime()) / 86400000));
    const solid = BAR_SOLID[computeTaskStatus(task)] ?? "#c2c8d2";
    const soft = hexToRgba(solid, 0.22);
    return { left: si * COL, width: (ei - si + 1) * COL, solid, soft };
  }

  const ROW_H = 40;
  const HEADER_H = 52;

  return (
    <div className="px-7 pb-8">
      <div className="bg-white border rounded-[15px] overflow-hidden" style={{ borderColor: "#ebedf2" }}>
        {/* 범례 */}
        <div className="flex flex-wrap items-center gap-5 px-5 py-[15px] border-b" style={{ background: "#fcfcfd", borderColor: "#f0f1f5" }}>
          <span className="text-[13px] font-bold" style={{ color: "#3d4353" }}>범례</span>
          {[
            { label: "완료", color: "#16a37f" },
            { label: "진행중", color: "#4f46e5" },
            { label: "예정", color: "#c2c8d2" },
            { label: "지연", color: "#f5920b" },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5 text-[12.5px] font-semibold" style={{ color: "#5b6273" }}>
              <span className="inline-block w-[22px] h-[9px] rounded-[4px]" style={{ background: l.color }} />
              {l.label}
            </div>
          ))}
          {todayLeft >= 0 && todayLeft <= totalW && (
            <div className="ml-auto flex items-center gap-1.5 text-[12.5px] font-bold" style={{ color: "#e11d48" }}>
              <span className="inline-block w-0.5 h-3.5" style={{ background: "#e11d48" }} />
              오늘 {today.toLocaleDateString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" }).replace(/\. /g, ".").replace(/\.$/, "")}
            </div>
          )}
        </div>

        <div className="flex">
          {/* 좌측 TASK 레이블 */}
          <div className="shrink-0 border-r" style={{ width: 250, borderColor: "#eef0f4" }}>
            <div
              className="flex items-end px-[18px] border-b text-[11.5px] font-bold"
              style={{ height: HEADER_H, paddingBottom: 9, borderColor: "#eef0f4", color: "#9298a8" }}
            >
              TASK
            </div>
            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col justify-center px-[18px] border-b"
                style={{ height: ROW_H, borderColor: "#f4f5f8" }}
              >
                <div className="text-[13px] font-semibold truncate tracking-tight" style={{ color: "#2b3040" }}>
                  {task.name}
                </div>
                <div className="text-[11px] font-medium" style={{ color: "#9298a8" }}>
                  {task.phase}{task.phase && task.assignee ? " · " : ""}{task.assignee}
                </div>
              </div>
            ))}
          </div>

          {/* 우측 간트 영역 */}
          <div className="flex-1 overflow-x-auto gantt-scroll">
            <div style={{ width: totalW, position: "relative" }}>
              {/* 월 헤더 */}
              <div className="flex border-b" style={{ borderColor: "#f4f5f8", height: 26 }}>
                {months.map((m, i) => (
                  <div
                    key={i}
                    className="shrink-0 flex items-center px-3 text-xs font-bold border-r"
                    style={{ width: m.width, borderColor: "#eef0f4", color: "#5b6273" }}
                  >
                    {m.label}
                  </div>
                ))}
              </div>

              {/* 일 헤더 */}
              <div className="flex border-b" style={{ borderColor: "#eef0f4", height: 26 }}>
                {days.map((d, i) => (
                  <div
                    key={i}
                    className="shrink-0 flex flex-col items-center justify-center border-r"
                    style={{ width: COL, background: d.headBg, borderColor: "#f4f5f8" }}
                  >
                    <span className="text-[9px] font-semibold leading-none" style={{ color: d.dowColor }}>{d.dow}</span>
                    <span className="text-[10px] font-bold leading-snug tabular-nums" style={{ color: d.numColor }}>{d.dnum}</span>
                  </div>
                ))}
              </div>

              {/* 간트 바 영역 */}
              <div style={{ position: "relative" }}>
                {/* 배경 그리드 */}
                <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                  {days.map((d, i) => (
                    <div
                      key={i}
                      style={{
                        position: "absolute", top: 0, bottom: 0,
                        width: COL, left: i * COL,
                        background: d.colBg,
                        borderRight: "1px solid #f4f5f8",
                      }}
                    />
                  ))}
                  {/* 오늘 선 */}
                  {todayLeft >= 0 && todayLeft <= totalW && (
                    <>
                      <div style={{ position: "absolute", top: 0, bottom: 0, width: 2, left: todayLeft, background: "#e11d48", zIndex: 3 }} />
                      <div style={{ position: "absolute", top: -5, left: todayLeft - 4.5, width: 11, height: 11, borderRadius: "50%", background: "#e11d48", border: "2px solid #fff", zIndex: 4 }} />
                    </>
                  )}
                </div>

                {/* 각 행의 바 */}
                {tasks.map((task) => {
                  const bar = taskBar(task);
                  return (
                    <div key={task.id} style={{ height: ROW_H, position: "relative", borderBottom: "1px solid #f4f5f8" }}>
                      {bar && (
                        <div
                          title={task.name}
                          style={{
                            position: "absolute", top: 9, height: 22,
                            left: bar.left, width: bar.width,
                            borderRadius: 7,
                            background: bar.soft,
                            overflow: "hidden",
                            display: "flex",
                            alignItems: "center",
                            boxShadow: "0 1px 3px rgba(30,35,48,.1)",
                          }}
                        >
                          <div style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: `${task.progress}%`, background: bar.solid }} />
                          <span style={{ position: "relative", paddingLeft: 9, fontSize: 10.5, fontWeight: 700, color: task.status === "todo" ? "#6b7180" : "#1f2430", whiteSpace: "nowrap" }}>
                            {task.progress}%
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
