"use client";

import { useState } from "react";
import type { Task } from "@prisma/client";
import { computeTaskStatus } from "@/lib/taskStatus";

const PHASES = ["기획", "분석", "설계", "개발", "테스트", "운영"];
const ASSIGNEES = ["김서준", "이지우", "박하은", "최도윤", "정유나"];

function toDateInput(d: Date | null | undefined) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

type FormData = {
  name: string; assignee: string;
  priority: string; progress: number;
  startDate: string; endDate: string; description: string;
};

function buildForm(task?: Task): FormData {
  return {
    name: task?.name ?? "",
    assignee: task?.assignee ?? "",
    priority: task?.priority ?? "보통",
    progress: task?.progress ?? 0,
    startDate: toDateInput(task?.startDate),
    endDate: toDateInput(task?.endDate),
    description: task?.description ?? "",
  };
}

export function TaskFormModal({
  editTask,
  onClose,
  onSubmit,
  onDelete,
}: {
  projectId: string;
  editTask?: Task;
  onClose: () => void;
  onSubmit: (form: Partial<Task>) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}) {
  const isEdit = !!editTask;
  const [form, setForm] = useState<FormData>(buildForm(editTask));
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const f = (key: keyof FormData, val: string | number) => setForm((p) => ({ ...p, [key]: val }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoading(true);
    await onSubmit({
      name: form.name.trim(),
      assignee: form.assignee || null,
      priority: form.priority,
      progress: Number(form.progress),
      startDate: form.startDate ? new Date(form.startDate) : null,
      endDate: form.endDate ? new Date(form.endDate) : null,
      description: form.description || null,
    } as Partial<Task>);
    setLoading(false);
  }

  async function handleDelete() {
    if (!editTask || !onDelete) return;
    setLoading(true);
    await onDelete(editTask.id);
    setLoading(false);
  }

  const inputCls = "w-full h-10 px-3 rounded-[10px] border text-[13px] outline-none";
  const inputStyle = { borderColor: "#e2e5ec", color: "#4b5162" };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(15,18,30,.55)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-[18px] shadow-2xl w-full max-w-lg mx-4 overflow-hidden max-h-[90vh] flex flex-col">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-6 py-5 border-b shrink-0" style={{ borderColor: "#eef0f4" }}>
          <span className="text-[16px] font-extrabold" style={{ color: "#1a1e2b" }}>
            {isEdit ? "TASK 수정" : "신규 TASK 등록"}
          </span>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "#f1f3f7", color: "#8b92a3" }}>✕</button>
        </div>

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-4 overflow-y-auto">
          {/* TASK명 */}
          <div>
            <label className="text-xs font-bold mb-1.5 block" style={{ color: "#000000" }}>TASK명 *</label>
            <input value={form.name} onChange={(e) => f("name", e.target.value)} placeholder="TASK명을 입력하세요" required
              className="w-full h-10 px-3.5 rounded-[10px] border text-[13.5px] outline-none" style={{ borderColor: "#e2e5ec", color: "#242a38" }} />
          </div>

          {/* 담당자 / 우선순위 / 상태 / 진척률 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#000000" }}>담당자</label>
              <select value={form.assignee} onChange={(e) => f("assignee", e.target.value)} className={inputCls} style={inputStyle}>
                <option value="">-</option>
                {ASSIGNEES.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#000000" }}>우선순위</label>
              <select value={form.priority} onChange={(e) => f("priority", e.target.value)} className={inputCls} style={inputStyle}>
                <option value="높음">높음</option>
                <option value="보통">보통</option>
                <option value="낮음">낮음</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#000000" }}>진행상태</label>
              {(() => {
                const STATUS_MAP = {
                  done:  { label: "완료",  bg: "#e6f6f0", fg: "#0d7a5f" },
                  doing: { label: "진행중", bg: "#eaecfe", fg: "#4338ca" },
                  todo:  { label: "예정",  bg: "#eef1f5", fg: "#6b7280" },
                  delay: { label: "지연",  bg: "#fdeede", fg: "#c2620f" },
                };
                const autoStatus = computeTaskStatus({
                  progress: Number(form.progress),
                  startDate: form.startDate ? new Date(form.startDate) : null,
                  endDate:   form.endDate   ? new Date(form.endDate)   : null,
                });
                const st = STATUS_MAP[autoStatus];
                return (
                  <div className="w-full h-10 px-3 rounded-[10px] border flex items-center"
                    title="처리기간 기준 자동 산정"
                    style={{ borderColor: "#e2e5ec", background: "#f8f9fb" }}>
                    <span className="text-[13px] font-bold" style={{ color: st.fg }}>{st.label}</span>
                  </div>
                );
              })()}
            </div>
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#000000" }}>진척률 (%)</label>
              <input
                type="number" min={0} max={100} step={1}
                value={form.progress}
                onChange={(e) => f("progress", Math.min(100, Math.max(0, Number(e.target.value))))}
                className={inputCls}
                style={inputStyle}
                placeholder="0 ~ 100"
              />
            </div>
          </div>

          {/* 처리기간 */}
          <div>
            <label className="text-xs font-bold mb-1.5 block" style={{ color: "#000000" }}>처리기간</label>
            <div className="grid grid-cols-2 gap-3">
              <input type="date" value={form.startDate} onChange={(e) => f("startDate", e.target.value)} className={inputCls} style={inputStyle} />
              <input type="date" value={form.endDate} onChange={(e) => f("endDate", e.target.value)} className={inputCls} style={inputStyle} />
            </div>
          </div>

          {/* 상세내용 */}
          <div>
            <label className="text-xs font-bold mb-1.5 block" style={{ color: "#000000" }}>상세내용</label>
            <textarea
              value={form.description}
              onChange={(e) => f("description", e.target.value)}
              placeholder="TASK 상세내용을 입력하세요"
              rows={5}
              className="w-full px-3 py-2.5 rounded-[10px] border text-[13px] outline-none resize-none"
              style={{ borderColor: "#e2e5ec", color: "#4b5162", lineHeight: 1.6 }}
            />
          </div>

          {/* 삭제 확인 */}
          {isEdit && confirmDelete && (
            <div className="rounded-[10px] p-3 text-[13px] font-semibold" style={{ background: "#fdeede", color: "#c2620f" }}>
              정말 삭제하시겠습니까?
            </div>
          )}

          {/* 버튼 */}
          <div className="flex items-center gap-2.5 pt-2">
            {isEdit && (
              <button type="button" disabled={loading}
                onClick={() => confirmDelete ? handleDelete() : setConfirmDelete(true)}
                className="h-10 px-4 rounded-[10px] text-[13px] font-bold border disabled:opacity-60"
                style={{ borderColor: "#fca5a5", color: "#e11d48", background: confirmDelete ? "#fee2e2" : "#fff" }}>
                {confirmDelete ? "확인 삭제" : "삭제"}
              </button>
            )}
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-[10px] text-[13.5px] font-bold border"
              style={{ borderColor: "#e2e5ec", color: "#6b7280", background: "#fff" }}>
              취소
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 h-10 rounded-[10px] text-[13.5px] font-bold text-white disabled:opacity-60"
              style={{ background: "linear-gradient(135deg,#6366f1,#4338ca)" }}>
              {loading ? "저장 중..." : isEdit ? "수정" : "등록"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
