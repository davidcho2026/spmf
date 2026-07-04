"use client";

import { useState } from "react";
import type { WBSItem } from "@prisma/client";

const PHASES = ["기획", "분석", "설계", "개발", "테스트", "운영"];
const ASSIGNEES = ["김서준", "이지우", "박하은", "최도윤", "정유나"];

function toDateInput(d: Date | null | undefined) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

type FormData = {
  name: string; parentId: string; phase: string; assignee: string;
  priority: string; status: string; progress: number;
  startDate: string; endDate: string;
  planStartDate: string; planEndDate: string;
  description: string;
};

function buildForm(item?: WBSItem): FormData {
  return {
    name: item?.name ?? "",
    parentId: item?.parentId ?? "",
    phase: item?.phase ?? "",
    assignee: item?.assignee ?? "",
    priority: item?.priority ?? "보통",
    status: item?.status ?? "todo",
    progress: item?.progress ?? 0,
    startDate: toDateInput(item?.startDate),
    endDate: toDateInput(item?.endDate),
    planStartDate: toDateInput(item?.planStartDate),
    planEndDate: toDateInput(item?.planEndDate),
    description: item?.description ?? "",
  };
}

export function WBSFormModal({
  parents,
  editItem,
  hasChildren,
  onClose,
  onSubmit,
  onDelete,
}: {
  parents: WBSItem[];
  editItem?: WBSItem;
  hasChildren?: boolean;
  onClose: () => void;
  onSubmit: (form: Partial<WBSItem> & { parentId?: string | null }) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}) {
  const isEdit = !!editItem;
  const isLevel1 = editItem?.level === 1;
  const [form, setForm] = useState<FormData>(buildForm(editItem));
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteBlocked, setDeleteBlocked] = useState(false);

  const f = (key: keyof FormData, val: string | number) => setForm((p) => ({ ...p, [key]: val }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoading(true);
    await onSubmit({
      name: form.name.trim(),
      parentId: form.parentId || null,
      level: form.parentId ? 2 : 1,
      phase: form.phase || null,
      assignee: form.assignee || null,
      priority: form.priority,
      status: form.status,
      progress: Number(form.progress),
      startDate: form.startDate ? new Date(form.startDate) : null,
      endDate: form.endDate ? new Date(form.endDate) : null,
      planStartDate: form.planStartDate ? new Date(form.planStartDate) : null,
      planEndDate: form.planEndDate ? new Date(form.planEndDate) : null,
      description: form.description || null,
    });
    setLoading(false);
  }

  async function handleDelete() {
    if (!editItem || !onDelete) return;
    setLoading(true);
    await onDelete(editItem.id);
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
            {isEdit ? "WBS 항목 수정" : "신규 WBS 항목 등록"}
          </span>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "#f1f3f7", color: "#8b92a3" }}>✕</button>
        </div>

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-4 overflow-y-auto">
          {/* 상위 항목 */}
          <div>
            <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>상위 항목</label>
            <select value={form.parentId} onChange={(e) => f("parentId", e.target.value)} disabled={isEdit} className={inputCls} style={{ ...inputStyle, background: isEdit ? "#f8f9fb" : undefined }}>
              <option value="">없음 (1단계)</option>
              {parents.filter((p) => p.level === 1).map((p) => (
                <option key={p.id} value={p.id}>{p.code} {p.name}</option>
              ))}
            </select>
          </div>

          {/* 항목명 */}
          <div>
            <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>항목명 *</label>
            <input value={form.name} onChange={(e) => f("name", e.target.value)} placeholder="WBS 항목명을 입력하세요" required
              className="w-full h-10 px-3.5 rounded-[10px] border text-[13.5px] outline-none" style={{ borderColor: "#e2e5ec", color: "#242a38" }} />
          </div>

          {/* 진척률 / 담당자 — 진척률은 2단계만 */}
          <div className={`grid gap-3 ${isLevel1 ? "grid-cols-1" : "grid-cols-2"}`}>
            {!isLevel1 && (
              <div>
                <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>진척률 (%)</label>
                <input
                  type="number" min={0} max={100} step={1}
                  value={form.progress}
                  onChange={(e) => f("progress", Math.min(100, Math.max(0, Number(e.target.value))))}
                  className={inputCls}
                  style={inputStyle}
                  placeholder="0 ~ 100"
                />
              </div>
            )}
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>담당자</label>
              <select value={form.assignee} onChange={(e) => f("assignee", e.target.value)} className={inputCls} style={inputStyle}>
                <option value="">-</option>
                {ASSIGNEES.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          </div>

          {/* 우선순위 / 상태 — 상태는 2단계만 */}
          <div className={`grid gap-3 ${isLevel1 ? "grid-cols-1" : "grid-cols-2"}`}>
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>우선순위</label>
              <select value={form.priority} onChange={(e) => f("priority", e.target.value)} className={inputCls} style={inputStyle}>
                <option value="높음">높음</option>
                <option value="보통">보통</option>
                <option value="낮음">낮음</option>
              </select>
            </div>
            {!isLevel1 && (
              <div>
                <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>상태</label>
                <select value={form.status} onChange={(e) => f("status", e.target.value)} className={inputCls} style={inputStyle}>
                  <option value="todo">예정</option>
                  <option value="doing">진행중</option>
                  <option value="done">완료</option>
                  <option value="delay">지연</option>
                </select>
              </div>
            )}
          </div>

          {/* 계획기간 — 2단계만 */}
          {!isLevel1 && (
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>계획기간</label>
              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={form.planStartDate} onChange={(e) => f("planStartDate", e.target.value)} className={inputCls} style={inputStyle} />
                <input type="date" value={form.planEndDate} onChange={(e) => f("planEndDate", e.target.value)} className={inputCls} style={inputStyle} />
              </div>
            </div>
          )}

          {/* 수행기간 — 2단계만 */}
          {!isLevel1 && (
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>수행기간</label>
              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={form.startDate} onChange={(e) => f("startDate", e.target.value)} className={inputCls} style={inputStyle} />
                <input type="date" value={form.endDate} onChange={(e) => f("endDate", e.target.value)} className={inputCls} style={inputStyle} />
              </div>
            </div>
          )}

          {/* 삭제 차단 알럿 */}
          {isEdit && deleteBlocked && (
            <div className="rounded-[10px] p-3 text-[13px] font-semibold flex items-center gap-2" style={{ background: "#fdeede", color: "#c2620f" }}>
              <span>⚠️</span>
              <span>하위 항목이 존재합니다. 하위 항목을 먼저 삭제해주세요.</span>
            </div>
          )}

          {/* 삭제 확인 */}
          {isEdit && confirmDelete && !deleteBlocked && (
            <div className="rounded-[10px] p-3 text-[13px] font-semibold" style={{ background: "#fdeede", color: "#c2620f" }}>
              정말 삭제하시겠습니까?
            </div>
          )}

          {/* 버튼 */}
          <div className="flex items-center gap-2.5 pt-2">
            {isEdit && (
              <button type="button" disabled={loading}
                onClick={() => {
                  if (hasChildren) { setDeleteBlocked(true); setConfirmDelete(false); return; }
                  setDeleteBlocked(false);
                  confirmDelete ? handleDelete() : setConfirmDelete(true);
                }}
                className="h-10 px-4 rounded-[10px] text-[13px] font-bold border transition-colors disabled:opacity-60"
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
