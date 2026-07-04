"use client";

import { useState } from "react";
import type { Task } from "@prisma/client";

const STATUS_MAP: Record<string, { label: string; bg: string; fg: string }> = {
  done:  { label: "완료",  bg: "#e6f6f0", fg: "#0d7a5f" },
  doing: { label: "진행중", bg: "#eaecfe", fg: "#4338ca" },
  todo:  { label: "예정",  bg: "#eef1f5", fg: "#6b7280" },
  delay: { label: "지연",  bg: "#fdeede", fg: "#c2620f" },
};

const PRIORITY_COLOR: Record<string, string> = {
  높음: "#e11d48",
  보통: "#d97706",
  낮음: "#94a3b8",
};

const AVATAR_COLOR: Record<string, string> = {
  김서준: "#4f46e5", 이지우: "#0ea5e9", 박하은: "#16a37f",
  최도윤: "#f59e0b", 정유나: "#8b5cf6",
};

const BAR_COLOR: Record<string, string> = {
  done: "#16a37f", doing: "#4f46e5", todo: "#c2c8d2", delay: "#f5920b",
};

function fmtDate(d: Date | null) {
  if (!d) return "-";
  return new Date(d).toISOString().slice(0, 10).replaceAll("-", ".");
}

export function TaskListView({
  tasks,
  onStatusChange,
  onEdit,
}: {
  tasks: Task[];
  onStatusChange: (taskId: string, status: string) => void;
  onEdit: (task: Task) => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("전체");
  const [assigneeFilter, setAssigneeFilter] = useState("전체");

  const assignees = ["전체", ...Array.from(new Set(tasks.map((t) => t.assignee).filter(Boolean) as string[]))];

  const filtered = tasks.filter((t) => {
    const matchSearch = !search || t.name.includes(search) || (t.assignee ?? "").includes(search);
    const matchStatus = statusFilter === "전체" || t.status === statusFilter;
    const matchAssignee = assigneeFilter === "전체" || t.assignee === assigneeFilter;
    return matchSearch && matchStatus && matchAssignee;
  });

  return (
    <div className="px-7 pb-8">
      <div className="bg-white border rounded-[15px] overflow-hidden" style={{ borderColor: "#ebedf2" }}>
        {/* 검색/필터 바 */}
        <div className="flex flex-wrap items-center gap-2.5 px-[18px] py-4 border-b" style={{ background: "#fcfcfd", borderColor: "#f0f1f5" }}>
          <div
            className="flex items-center gap-2 flex-1 min-w-[180px] max-w-xs h-10 px-3 rounded-[10px] border"
            style={{ background: "#fff", borderColor: "#e2e5ec" }}
          >
            <span className="text-sm" style={{ color: "#a5abba" }}>🔍</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="TASK명 · 담당자 검색"
              className="flex-1 text-[13px] outline-none bg-transparent"
              style={{ color: "#242a38" }}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3.5 rounded-[10px] border text-[13px] font-semibold outline-none"
            style={{ background: "#fff", borderColor: "#e2e5ec", color: "#4b5162" }}
          >
            <option value="전체">전체 상태</option>
            <option value="done">완료</option>
            <option value="doing">진행중</option>
            <option value="todo">예정</option>
            <option value="delay">지연</option>
          </select>

          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="h-10 px-3.5 rounded-[10px] border text-[13px] font-semibold outline-none"
            style={{ background: "#fff", borderColor: "#e2e5ec", color: "#4b5162" }}
          >
            {assignees.map((a) => <option key={a} value={a}>{a === "전체" ? "담당자" : a}</option>)}
          </select>
        </div>

        {/* 테이블 헤더 */}
        <div className="hidden md:grid text-[11.5px] font-bold border-b"
          style={{ gridTemplateColumns: "88px 2.2fr 76px 140px 150px 1fr 92px 48px", background: "#f8f9fb", borderColor: "#eef0f4", color: "#9298a8" }}>
          {["상태","TASK명","단계","담당자","기간","진행률","우선순위",""].map((label, i, arr) => (
            <div key={i} className="flex items-center justify-center py-3 px-3 text-center"
              style={{ borderRight: i < arr.length - 1 ? "1px solid #e8eaf0" : "none" }}>
              {label}
            </div>
          ))}
        </div>

        {/* 목록 */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-sm" style={{ color: "#9298a8" }}>해당하는 TASK가 없습니다.</div>
        ) : (
          filtered.map((task) => {
            const st = STATUS_MAP[task.status] ?? STATUS_MAP.todo;
            const barColor = BAR_COLOR[task.status] ?? "#c2c8d2";
            const avatarColor = AVATAR_COLOR[task.assignee ?? ""] ?? "#6b7280";

            const SEP = "1px solid #e8eaf0";
            return (
              <div
                key={task.id}
                className="flex flex-col md:grid border-b hover:bg-[#fafbfd] transition-colors group"
                style={{
                  gridTemplateColumns: "88px 2.2fr 76px 140px 150px 1fr 92px 48px",
                  borderColor: "#f2f3f7",
                  alignItems: "center",
                }}
              >
                {/* 상태 */}
                <div className="flex items-center justify-center px-3 py-[15px]" style={{ borderRight: SEP }}>
                  <select
                    value={task.status}
                    onChange={(e) => onStatusChange(task.id, e.target.value)}
                    className="text-[11.5px] font-bold rounded-[7px] border-none outline-none cursor-pointer px-2.5 py-1"
                    style={{ background: st.bg, color: st.fg }}
                  >
                    <option value="done">완료</option>
                    <option value="doing">진행중</option>
                    <option value="todo">예정</option>
                    <option value="delay">지연</option>
                  </select>
                </div>

                {/* TASK명 */}
                <div className="px-3 py-[15px] text-[13.5px] font-semibold tracking-tight" style={{ borderRight: SEP, color: "#242a38" }}>
                  {task.name}
                </div>

                {/* 단계 */}
                <div className="flex items-center justify-center px-3 py-[15px]" style={{ borderRight: SEP }}>
                  {task.phase && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md" style={{ background: "#f1f3f7", color: "#6b7180" }}>
                      {task.phase}
                    </span>
                  )}
                </div>

                {/* 담당자 */}
                <div className="flex items-center gap-2 px-3 py-[15px]" style={{ borderRight: SEP }}>
                  {task.assignee && (
                    <>
                      <span className="w-[26px] h-[26px] rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ background: avatarColor }}>
                        {task.assignee.charAt(0)}
                      </span>
                      <span className="text-[13px] font-medium" style={{ color: "#3d4353" }}>{task.assignee}</span>
                    </>
                  )}
                </div>

                {/* 기간 */}
                <div className="flex items-center justify-center px-3 py-[15px] text-[12.5px] font-medium tabular-nums" style={{ borderRight: SEP, color: "#6b7180" }}>
                  {fmtDate(task.startDate)} ~ {fmtDate(task.endDate)}
                </div>

                {/* 진행률 */}
                <div className="flex items-center gap-2 px-3 py-[15px]" style={{ borderRight: SEP }}>
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "#eef0f4" }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${task.progress}%`, background: barColor }} />
                  </div>
                  <span className="text-xs font-bold tabular-nums w-8 text-right" style={{ color: "#6b7180" }}>{task.progress}%</span>
                </div>

                {/* 우선순위 */}
                <div className="flex items-center justify-center gap-1.5 px-3 py-[15px]" style={{ borderRight: SEP }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: PRIORITY_COLOR[task.priority] ?? "#94a3b8" }} />
                  <span className="text-[12.5px] font-semibold" style={{ color: "#4b5162" }}>{task.priority}</span>
                </div>

                {/* 편집 */}
                <div className="flex items-center justify-center py-[15px]">
                  <button
                    onClick={() => onEdit(task)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[13px]"
                    style={{ background: "#eef0fe", color: "#4338ca" }}
                    title="편집"
                  >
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
