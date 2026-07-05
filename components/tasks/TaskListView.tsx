"use client";

import type { Task } from "@prisma/client";
import { computeTaskStatus } from "@/lib/taskStatus";

export const STATUS_MAP: Record<string, { label: string; bg: string; fg: string }> = {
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

const BAR_COLOR: Record<string, string> = {
  done: "#16a37f", doing: "#4f46e5", todo: "#c2c8d2", delay: "#f5920b",
};

function fmtDate(d: Date | null) {
  if (!d) return "-";
  return new Date(d).toISOString().slice(0, 10).replaceAll("-", ".");
}

export function TaskListView({
  tasks,
  onEdit,
}: {
  tasks: Task[];
  onEdit: (task: Task) => void;
}) {
  return (
    <div className="px-7 pb-8">
      <div className="bg-white border rounded-[15px] overflow-hidden" style={{ borderColor: "#ebedf2" }}>
        {/* 테이블 헤더 */}
        <div className="hidden md:grid text-[11.5px] font-bold border-b"
          style={{ gridTemplateColumns: "88px 0.65fr 1.5fr 140px 200px 0.5fr 92px", background: "#f8f9fb", borderColor: "#eef0f4", color: "#9298a8" }}>
          {["진행상태","TASK명","상세내용","담당자","처리기간","진척률","우선순위"].map((label, i, arr) => (
            <div key={i} className="flex items-center justify-center py-3 px-3 text-center"
              style={{ borderRight: i < arr.length - 1 ? "1px solid #e8eaf0" : "none" }}>
              {label}
            </div>
          ))}
        </div>

        {/* 목록 */}
        {tasks.length === 0 ? (
          <div className="py-16 text-center text-sm" style={{ color: "#9298a8" }}>해당하는 TASK가 없습니다.</div>
        ) : (
          tasks.map((task) => {
            const autoStatus = computeTaskStatus(task);
            const st = STATUS_MAP[autoStatus];
            const barColor = BAR_COLOR[autoStatus];
            const SEP = "1px solid #e8eaf0";
            return (
              <div
                key={task.id}
                onClick={() => onEdit(task)}
                className="flex flex-col md:grid border-b hover:bg-[#fafbfd] transition-colors cursor-pointer"
                style={{
                  gridTemplateColumns: "88px 0.65fr 1.5fr 140px 200px 0.5fr 92px",
                  borderColor: "#f2f3f7",
                  alignItems: "center",
                }}
              >
                {/* 진행상태 */}
                <div className="flex items-center justify-center px-3 py-[15px]" style={{ borderRight: SEP }}>
                  <span className="text-[11.5px] font-bold rounded-[7px] px-2.5 py-1"
                    style={{ background: st.bg, color: st.fg }}>
                    {st.label}
                  </span>
                </div>

                {/* TASK명 */}
                <div className="px-3 py-[15px] text-[13.5px] font-semibold tracking-tight truncate" style={{ borderRight: SEP, color: "#242a38" }}>
                  {task.name}
                </div>

                {/* 상세내용 */}
                <div className="px-3 py-[15px] text-[12.5px] truncate" style={{ borderRight: SEP, color: "#6b7180" }}>
                  {task.description ?? "-"}
                </div>

                {/* 담당자 */}
                <div className="flex items-center justify-center px-3 py-[15px]" style={{ borderRight: SEP }}>
                  <span className="text-[13px] font-medium" style={{ color: "#3d4353" }}>{task.assignee ?? "-"}</span>
                </div>

                {/* 기간 */}
                <div className="flex items-center justify-center px-3 py-[15px] text-[12.5px] font-medium tabular-nums whitespace-nowrap" style={{ borderRight: SEP, color: "#6b7180" }}>
                  {fmtDate(task.startDate)} ~ {fmtDate(task.endDate)}
                </div>

                {/* 진척률 */}
                <div className="flex items-center gap-2 px-3 py-[15px]" style={{ borderRight: SEP }}>
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "#eef0f4" }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${task.progress}%`, background: barColor }} />
                  </div>
                  <span className="text-xs font-bold tabular-nums w-8 text-right" style={{ color: "#6b7180" }}>{task.progress}%</span>
                </div>

                {/* 우선순위 */}
                <div className="flex items-center justify-center gap-1.5 px-3 py-[15px]">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: PRIORITY_COLOR[task.priority] ?? "#94a3b8" }} />
                  <span className="text-[12.5px] font-semibold" style={{ color: "#4b5162" }}>{task.priority}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
