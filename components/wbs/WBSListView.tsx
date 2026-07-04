"use client";

import { useState } from "react";
import type { WBSItem } from "@prisma/client";

const STATUS_MAP: Record<string, { label: string; bg: string; fg: string }> = {
  done:  { label: "완료",   bg: "#e6f6f0", fg: "#0d7a5f" },
  doing: { label: "진행중", bg: "#eaecfe", fg: "#4338ca" },
  todo:  { label: "예정",   bg: "#eef1f5", fg: "#6b7280" },
  delay: { label: "지연",   bg: "#fdeede", fg: "#c2620f" },
};

const BAR_COLOR: Record<string, string> = {
  done: "#16a37f", doing: "#4f46e5", todo: "#c2c8d2", delay: "#f5920b",
};

function fmtWbsId(code: string): string {
  const parts = code.split(".");
  if (parts.length === 1) return `WBS-${parts[0].padStart(2, "0")}`;
  return `WBS-${parts[0].padStart(2, "0")}-${parts[1].padStart(3, "0")}`;
}

function fmtDate(d: Date | null | undefined) {
  if (!d) return "-";
  return new Date(d).toISOString().slice(0, 10).replaceAll("-", ".");
}

function calcStatus(item: WBSItem): string {
  if (item.progress >= 100) return "done";
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const start = item.startDate ? new Date(item.startDate) : null;
  const end = item.endDate ? new Date(item.endDate) : null;
  if (end && end < today) return "delay";
  if (start && start <= today && (!end || end >= today)) return "doing";
  return "todo";
}

// 1단계 항목의 하위 데이터 집계
function aggregateChildren(parentId: string, items: WBSItem[]) {
  const children = items.filter((i) => i.parentId === parentId);
  if (children.length === 0) return null;

  const progress = Math.round(children.reduce((s, c) => s + c.progress, 0) / children.length);

  // 진행상태: delay > doing > todo > done 우선순위
  const statuses = children.map(calcStatus);
  let status = "todo";
  if (statuses.every((s) => s === "done")) status = "done";
  else if (statuses.some((s) => s === "delay")) status = "delay";
  else if (statuses.some((s) => s === "doing")) status = "doing";

  // 계획기간
  const planStarts = children.map((c) => c.planStartDate).filter(Boolean) as Date[];
  const planEnds = children.map((c) => c.planEndDate).filter(Boolean) as Date[];
  const planStartDate = planStarts.length ? new Date(Math.min(...planStarts.map((d) => new Date(d).getTime()))) : null;
  const planEndDate = planEnds.length ? new Date(Math.max(...planEnds.map((d) => new Date(d).getTime()))) : null;

  // 착수기간
  const starts = children.map((c) => c.startDate).filter(Boolean) as Date[];
  const ends = children.map((c) => c.endDate).filter(Boolean) as Date[];
  const startDate = starts.length ? new Date(Math.min(...starts.map((d) => new Date(d).getTime()))) : null;
  const endDate = ends.length ? new Date(Math.max(...ends.map((d) => new Date(d).getTime()))) : null;

  return { progress, status, planStartDate, planEndDate, startDate, endDate };
}

type FlatItem = WBSItem & { children: FlatItem[] };

function buildTree(items: WBSItem[]): FlatItem[] {
  const map = new Map<string, FlatItem>();
  items.forEach((i) => map.set(i.id, { ...i, children: [] }));
  const roots: FlatItem[] = [];
  items.forEach((i) => {
    const node = map.get(i.id)!;
    if (i.parentId && map.has(i.parentId)) map.get(i.parentId)!.children.push(node);
    else roots.push(node);
  });
  return roots;
}

function flattenWithDepth(nodes: FlatItem[], depth = 0): { item: FlatItem; depth: number }[] {
  const result: { item: FlatItem; depth: number }[] = [];
  for (const node of nodes) {
    result.push({ item: node, depth });
    result.push(...flattenWithDepth(node.children, depth + 1));
  }
  return result;
}

const PRIORITY_COLOR: Record<string, string> = { 높음: "#e11d48", 보통: "#d97706", 낮음: "#1a1e2b" };
const AVATAR_COLOR: Record<string, string> = {
  김서준: "#4f46e5", 이지우: "#0ea5e9", 박하은: "#16a37f", 최도윤: "#f59e0b", 정유나: "#8b5cf6",
};

const GRID = "130px 1fr 88px 120px 100px 130px 210px 210px 1fr 96px";
const SEP = "1px solid #e8eaf0";

export function WBSListView({ items, onEdit }: { items: WBSItem[]; onEdit: (item: WBSItem) => void }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("전체");
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const tree = buildTree(items);
  const flat = flattenWithDepth(tree);

  const filtered = flat.filter(({ item }) => {
    if (item.level === 1) return true;
    const matchSearch = !search || item.name.includes(search);
    const matchStatus = statusFilter === "전체" || calcStatus(item) === statusFilter;
    return matchSearch && matchStatus;
  });

  const visible = filtered.filter(({ item }) => {
    if (!item.parentId) return true;
    return !collapsed.has(item.parentId);
  });

  function toggleCollapse(id: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div className="px-7 pb-8">
      <div className="bg-white border rounded-[15px] overflow-hidden" style={{ borderColor: "#ebedf2" }}>
        {/* 검색/필터 바 */}
        <div className="flex flex-wrap items-center gap-2.5 px-[18px] py-4 border-b" style={{ background: "#fcfcfd", borderColor: "#f0f1f5" }}>
          <div className="flex items-center gap-2 flex-1 min-w-[180px] max-w-xs h-10 px-3 rounded-[10px] border" style={{ background: "#fff", borderColor: "#e2e5ec" }}>
            <span className="text-sm" style={{ color: "#a5abba" }}>🔍</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="WBS 항목명 검색"
              className="flex-1 text-[13px] outline-none bg-transparent" style={{ color: "#242a38" }} />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3.5 rounded-[10px] border text-[13px] font-semibold outline-none"
            style={{ background: "#fff", borderColor: "#e2e5ec", color: "#4b5162" }}>
            <option value="전체">전체 상태</option>
            <option value="done">완료</option>
            <option value="doing">진행중</option>
            <option value="todo">예정</option>
            <option value="delay">지연</option>
          </select>
        </div>

        {/* 헤더 */}
        <div className="hidden md:grid text-[16px] font-bold border-b"
          style={{ gridTemplateColumns: GRID, background: "#f8f9fb", borderColor: "#eef0f4", color: "#000000" }}>
          {["WBS ID", "WBS 항목명", "진행상태", "단계", "우선순위", "담당자", "계획기간", "수행기간", "진척률", "수정"].map((label, i, arr) => (
            <div key={i} className="flex items-center justify-center py-3 px-3 text-center"
              style={{ borderRight: i < arr.length - 1 ? SEP : "none" }}>
              {label}
            </div>
          ))}
        </div>

        {/* 목록 */}
        {visible.length === 0 ? (
          <div className="py-16 text-center text-sm" style={{ color: "#9298a8" }}>해당하는 항목이 없습니다.</div>
        ) : (
          visible.map(({ item, depth }) => {
            const isParent = item.level === 1;
            const hasChildren = items.some((i) => i.parentId === item.id);
            const phaseLabel = isParent
              ? ""
              : (items.find((i) => i.id === item.parentId)?.name ?? item.phase ?? "");
            const isCollapsed = collapsed.has(item.id);

            // 1단계: 하위 집계, 2단계: 본인 데이터
            const agg = isParent ? aggregateChildren(item.id, items) : null;
            const displayStatus = isParent ? (agg?.status ?? "todo") : calcStatus(item);
            const displayProgress = isParent ? (agg?.progress ?? 0) : item.progress;
            const displayPlanStart = isParent ? agg?.planStartDate : item.planStartDate;
            const displayPlanEnd = isParent ? agg?.planEndDate : item.planEndDate;
            const displayStart = isParent ? agg?.startDate : item.startDate;
            const displayEnd = isParent ? agg?.endDate : item.endDate;

            const st = STATUS_MAP[displayStatus] ?? STATUS_MAP.todo;
            const barColor = BAR_COLOR[displayStatus] ?? "#c2c8d2";
            const pad = { paddingTop: isParent ? 10 : 12, paddingBottom: isParent ? 10 : 12 };

            return (
              <div key={item.id} className="flex flex-col md:grid border-b transition-colors group"
                style={{ gridTemplateColumns: GRID, borderColor: "#f2f3f7", alignItems: "center", background: isParent ? "#f8f9fb" : "#fff" }}>

                {/* WBS ID */}
                <div className="flex items-center px-4" style={{ borderRight: SEP, ...pad }}>
                  <span className="text-[12px] font-bold tabular-nums" style={{ color: isParent ? "#4338ca" : "#6b7180" }}>
                    {fmtWbsId(item.code)}
                  </span>
                </div>

                {/* 항목명 */}
                <div className="flex items-center gap-1.5" style={{ borderRight: SEP, paddingLeft: 24 + depth * 20, ...pad, paddingRight: 12 }}>
                  {hasChildren && (
                    <button onClick={() => toggleCollapse(item.id)}
                      className="w-5 h-5 rounded flex items-center justify-center text-xs shrink-0"
                      style={{ background: "#eef0f4", color: "#7a8194" }}>
                      {isCollapsed ? "▶" : "▼"}
                    </button>
                  )}
                  {!hasChildren && depth > 0 && (
                    <span className="w-5 h-5 shrink-0 flex items-center justify-center text-[10px]" style={{ color: "#c2c8d2" }}>└</span>
                  )}
                  <span className="text-[12px] font-bold tabular-nums mr-1.5 shrink-0" style={{ color: isParent ? "#4338ca" : "#9298a8" }}>{item.code}</span>
                  <span className={`text-[13.5px] tracking-tight ${isParent ? "font-extrabold" : "font-semibold"}`}
                    style={{ color: isParent ? "#1a1e2b" : "#242a38" }}>{item.name}</span>
                </div>

                {/* 진행상태 */}
                <div className="flex items-center justify-center px-3" style={{ borderRight: SEP, ...pad }}>
                  <span className="text-[11.5px] font-bold rounded-[7px] py-1 inline-flex items-center justify-center"
                    style={{ background: st.bg, color: st.fg, width: 56 }}>
                    {st.label}
                  </span>
                </div>

                {/* 단계 */}
                <div className="flex items-center justify-center px-3" style={{ borderRight: SEP, ...pad }}>
                  {phaseLabel && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md" style={{ background: "#f1f3f7", color: "#6b7180" }}>
                      {phaseLabel}
                    </span>
                  )}
                </div>

                {/* 우선순위 */}
                <div className="flex items-center justify-center gap-1 px-3" style={{ borderRight: SEP, ...pad }}>
                  {!isParent && (
                    <>
                      <span className="text-[12px] font-semibold" style={{ color: PRIORITY_COLOR[item.priority] ?? "#94a3b8" }}>{item.priority}</span>
                    </>
                  )}
                </div>

                {/* 담당자 */}
                <div className="flex items-center justify-center gap-1.5 px-3" style={{ borderRight: SEP, ...pad }}>
                  {item.assignee && (
                    <span className="text-[12.5px] font-medium" style={{ color: "#3d4353" }}>{item.assignee}</span>
                  )}
                </div>

                {/* 계획기간 = planStartDate/planEndDate */}
                <div className={`flex items-center justify-center px-3 text-[12.5px] tabular-nums ${isParent ? "font-bold" : "font-medium"}`}
                  style={{ borderRight: SEP, color: isParent ? "#1a1e2b" : "#6b7180", ...pad }}>
                  <span className="flex items-center gap-1">
                    <span style={{ minWidth: 76, textAlign: "center" }}>{fmtDate(displayPlanStart)}</span>
                    <span>~</span>
                    <span style={{ minWidth: 76, textAlign: "center" }}>{fmtDate(displayPlanEnd)}</span>
                  </span>
                </div>

                {/* 수행기간: 예정→-, 진행중→시작일, 완료/지연→시작~종료 */}
                <div className={`flex items-center justify-center px-3 text-[12.5px] tabular-nums ${isParent ? "font-bold" : "font-medium"}`}
                  style={{ borderRight: SEP, color: isParent ? "#1a1e2b" : "#6b7180", ...pad }}>
                  {displayStatus === "todo" ? "-" : (
                    <span className="flex items-center gap-1">
                      <span style={{ minWidth: 76, textAlign: "center" }}>{fmtDate(displayStart)}</span>
                      <span>~</span>
                      <span style={{ minWidth: 76, textAlign: "center" }}>{displayStatus !== "doing" ? fmtDate(displayEnd) : ""}</span>
                    </span>
                  )}
                </div>

                {/* 진척률 */}
                <div className="flex items-center gap-2 px-3" style={{ borderRight: SEP, ...pad }}>
                  <div className="flex-1 rounded-full overflow-hidden" style={{ height: 15, background: "#eef0f4" }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${displayProgress}%`, background: barColor }} />
                  </div>
                  <span className="text-xs font-bold tabular-nums w-8 text-right" style={{ color: "#6b7180" }}>{displayProgress}%</span>
                </div>

                {/* 수정 */}
                <div className="flex items-center justify-center" style={pad}>
                  <button onClick={() => onEdit(item)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-[13px]"
                    style={{ background: "#eef0fe", color: "#4338ca" }}
                    title="수정">
                    ✎
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
