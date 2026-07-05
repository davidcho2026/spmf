"use client";

import type { WBSItem } from "@prisma/client";

const COL = 28;

const BAR_SOLID: Record<string, string> = {
  done: "#16a37f", doing: "#4f46e5", todo: "#c2c8d2", delay: "#f5920b",
};
function hexToRgba(hex: string, a: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function buildDays(start: Date, count: number) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start.getTime() + i * 86400000);
    const dow = d.getDay();
    const isToday = d.toDateString() === today.toDateString();
    const isWeekend = dow === 0 || dow === 6;
    return {
      date: d, dnum: String(d.getDate()),
      dow: ["일","월","화","수","목","금","토"][dow],
      headBg: isToday ? "#fdecef" : isWeekend ? "#fafbfc" : "#fff",
      colBg: isToday ? "rgba(225,29,72,.04)" : isWeekend ? "rgba(15,23,42,.025)" : "transparent",
      dowColor: dow === 0 ? "#e11d48" : dow === 6 ? "#4f46e5" : "#aab0bd",
      numColor: isToday ? "#e11d48" : "#6b7180",
    };
  });
}

function buildMonths(start: Date, count: number) {
  const months: { label: string; width: number }[] = [];
  let i = 0;
  while (i < count) {
    const mo = new Date(start.getTime() + i * 86400000).getMonth();
    let span = 0;
    while (i + span < count && new Date(start.getTime() + (i + span) * 86400000).getMonth() === mo) span++;
    months.push({ label: `${mo + 1}월`, width: span * COL });
    i += span;
  }
  return months;
}

type FlatRow = { item: WBSItem; depth: number };

function buildFlat(items: WBSItem[]): FlatRow[] {
  const map = new Map<string, WBSItem & { children: WBSItem[] }>();
  items.forEach((i) => map.set(i.id, { ...i, children: [] }));
  const roots: (WBSItem & { children: WBSItem[] })[] = [];
  items.forEach((i) => {
    if (i.parentId && map.has(i.parentId)) map.get(i.parentId)!.children.push(i);
    else roots.push(map.get(i.id)!);
  });
  const result: FlatRow[] = [];
  function walk(node: WBSItem & { children: WBSItem[] }, depth: number) {
    result.push({ item: node, depth });
    node.children.forEach((c) => walk(map.get(c.id)!, depth + 1));
  }
  roots.forEach((r) => walk(r, 0));
  return result;
}

export function WBSGanttView({ items }: { items: WBSItem[] }) {
  if (items.length === 0) return <div className="px-7 pb-8 text-center py-16 text-sm" style={{ color: "#9298a8" }}>항목이 없습니다.</div>;

  const allDates = items.flatMap((i) => [i.startDate, i.endDate]).filter(Boolean) as Date[];
  if (allDates.length === 0) return null;

  const minMs = Math.min(...allDates.map((d) => new Date(d).getTime()));
  const maxMs = Math.max(...allDates.map((d) => new Date(d).getTime()));
  const START = new Date(minMs - 3 * 86400000); START.setHours(0, 0, 0, 0);
  const END = new Date(maxMs + 5 * 86400000);
  const N = Math.ceil((END.getTime() - START.getTime()) / 86400000);

  const days = buildDays(START, N);
  const months = buildMonths(START, N);
  const totalW = N * COL;

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const todayLeft = Math.round((today.getTime() - START.getTime()) / 86400000) * COL;

  const flat = buildFlat(items);

  function bar(item: WBSItem) {
    if (!item.startDate || !item.endDate) return null;
    const s = new Date(item.startDate); s.setHours(0, 0, 0, 0);
    const e = new Date(item.endDate); e.setHours(0, 0, 0, 0);
    const si = Math.max(0, Math.round((s.getTime() - START.getTime()) / 86400000));
    const ei = Math.min(N - 1, Math.round((e.getTime() - START.getTime()) / 86400000));
    const solid = BAR_SOLID[item.status] ?? "#c2c8d2";
    return { left: si * COL, width: (ei - si + 1) * COL, solid, soft: hexToRgba(solid, 0.22) };
  }

  const ROW_H = 40;
  const LABEL_W = 260;

  return (
    <div className="px-7 pb-8">
      <div className="bg-white border rounded-[15px] overflow-hidden" style={{ borderColor: "#ebedf2" }}>
        {/* 범례 */}
        <div className="flex flex-wrap items-center gap-5 px-5 py-[15px] border-b" style={{ background: "#fcfcfd", borderColor: "#f0f1f5" }}>
          <span className="text-[13px] font-bold" style={{ color: "#3d4353" }}>범례</span>
          {[{ label: "완료", color: "#16a37f" }, { label: "진행중", color: "#4f46e5" }, { label: "예정", color: "#c2c8d2" }, { label: "지연", color: "#f5920b" }].map((l) => (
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
          {/* 좌측 레이블 */}
          <div className="shrink-0 border-r" style={{ width: LABEL_W, borderColor: "#eef0f4" }}>
            <div className="flex items-end px-[18px] border-b text-[11.5px] font-bold" style={{ height: 52, paddingBottom: 9, borderColor: "#eef0f4", color: "#9298a8" }}>
              WBS 항목
            </div>
            {flat.map(({ item, depth }) => (
              <div key={item.id} className="flex items-center gap-1.5 px-4 border-b"
                style={{ height: ROW_H, borderColor: "#f4f5f8", background: item.level === 1 ? "#f8f9fb" : "#fff", paddingLeft: 16 + depth * 18 }}>
                {depth > 0 && <span className="text-[10px] shrink-0" style={{ color: "#c2c8d2" }}>└</span>}
                <span className="text-[11px] font-bold tabular-nums mr-1 shrink-0" style={{ color: item.level === 1 ? "#4338ca" : "#9298a8" }}>{item.code}</span>
                <span className={`text-[12.5px] truncate ${item.level === 1 ? "font-extrabold" : "font-semibold"}`} style={{ color: item.level === 1 ? "#1a1e2b" : "#2b3040" }}>{item.name}</span>
              </div>
            ))}
          </div>

          {/* 간트 스크롤 영역 */}
          <div className="flex-1 overflow-x-auto gantt-scroll">
            <div style={{ width: totalW, position: "relative" }}>
              {/* 월 헤더 */}
              <div className="flex border-b" style={{ borderColor: "#f4f5f8", height: 26 }}>
                {months.map((m, i) => (
                  <div key={i} className="shrink-0 flex items-center px-3 text-xs font-bold border-r" style={{ width: m.width, borderColor: "#eef0f4", color: "#5b6273" }}>{m.label}</div>
                ))}
              </div>
              {/* 일 헤더 */}
              <div className="flex border-b" style={{ borderColor: "#eef0f4", height: 26 }}>
                {days.map((d, i) => (
                  <div key={i} className="shrink-0 flex flex-col items-center justify-center border-r" style={{ width: COL, background: d.headBg, borderColor: "#f4f5f8" }}>
                    <span className="text-[9px] font-semibold leading-none" style={{ color: d.dowColor }}>{d.dow}</span>
                    <span className="text-[10px] font-bold leading-snug tabular-nums" style={{ color: d.numColor }}>{d.dnum}</span>
                  </div>
                ))}
              </div>

              {/* 바 영역 */}
              <div style={{ position: "relative" }}>
                {/* 배경 그리드 */}
                <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                  {days.map((d, i) => (
                    <div key={i} style={{ position: "absolute", top: 0, bottom: 0, width: COL, left: i * COL, background: d.colBg, borderRight: "1px solid #f4f5f8" }} />
                  ))}
                  {todayLeft >= 0 && todayLeft <= totalW && (
                    <>
                      <div style={{ position: "absolute", top: 0, bottom: 0, width: 2, left: todayLeft, background: "#e11d48", zIndex: 3 }} />
                      <div style={{ position: "absolute", top: -5, left: todayLeft - 4.5, width: 11, height: 11, borderRadius: "50%", background: "#e11d48", border: "2px solid #fff", zIndex: 4 }} />
                    </>
                  )}
                </div>

                {flat.map(({ item }) => {
                  const b = bar(item);
                  const isParent = item.level === 1;
                  return (
                    <div key={item.id} style={{ height: ROW_H, position: "relative", borderBottom: "1px solid #f4f5f8", background: isParent ? "rgba(248,249,251,.6)" : "transparent" }}>
                      {b && (
                        <div title={item.name} style={{
                          position: "absolute", top: isParent ? 13 : 9, height: isParent ? 14 : 22,
                          left: b.left, width: b.width, borderRadius: isParent ? 4 : 7,
                          background: isParent ? b.solid : b.soft, overflow: "hidden",
                          display: "flex", alignItems: "center",
                          boxShadow: "0 1px 3px rgba(30,35,48,.1)",
                        }}>
                          {!isParent && (
                            <>
                              <div style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: `${item.progress}%`, background: b.solid }} />
                              <span style={{ position: "relative", paddingLeft: 9, fontSize: 10.5, fontWeight: 700, color: item.status === "todo" ? "#6b7180" : "#1f2430", whiteSpace: "nowrap" }}>
                                {item.progress}%
                              </span>
                            </>
                          )}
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
