"use client";

import { useState } from "react";
import { DeliverableListView, type DeliverableItem } from "./DeliverableListView";

export function DeliverablePageClient({
  initialItems,
  projectId,
  projectName,
}: {
  initialItems: DeliverableItem[];
  projectId: string;
  projectName: string;
}) {
  const [items, setItems] = useState<DeliverableItem[]>(initialItems);
  const [search, setSearch] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DeliverableItem | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const filtered = items.filter((d) =>
    !search || d.name.includes(search) || (d.description ?? "").includes(search)
  );

  const isNew = draft && !items.find((i) => i.id === draft.id)?.name;

  function startEdit(item: DeliverableItem) {
    setEditingId(item.id);
    setDraft({ ...item });
    setConfirmDelete(false);
  }

  function handleCancel() {
    if (draft && !draft.name) handleDelete(draft.id, true);
    setEditingId(null);
    setDraft(null);
    setConfirmDelete(false);
  }

  async function handleAdd() {
    const res = await fetch(`/api/projects/${projectId}/deliverables`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "" }),
    });
    if (res.ok) {
      const item: DeliverableItem = await res.json();
      setItems((prev) => [...prev, item]);
      startEdit(item);
    }
  }

  async function handleSave(item: DeliverableItem) {
    const res = await fetch(`/api/projects/${projectId}/deliverables/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    if (res.ok) {
      const updated: DeliverableItem = await res.json();
      setItems((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    }
    setEditingId(null);
    setDraft(null);
    setConfirmDelete(false);
  }

  async function handleDelete(id: string, force = false) {
    if (!force && !confirmDelete) { setConfirmDelete(true); return; }
    const res = await fetch(`/api/projects/${projectId}/deliverables/${id}`, { method: "DELETE" });
    if (res.ok) setItems((prev) => prev.filter((d) => d.id !== id));
    setEditingId(null);
    setDraft(null);
    setConfirmDelete(false);
  }

  return (
    <>
      {/* 헤더 */}
      <div className="px-7 pt-7 pb-5">
        <div className="flex items-center gap-2 mb-1 text-xs font-semibold" style={{ color: "#a0a8bb" }}>
          <span>{projectName}</span><span>›</span><span>산출물 관리</span>
        </div>
        <div className="flex items-center gap-3.5 flex-wrap">
          <h1 className="text-[22px] font-extrabold tracking-tight" style={{ color: "#1a1e2b" }}>
            산출물 관리
          </h1>
          <span className="inline-flex items-center justify-center h-6 min-w-[30px] px-2 rounded-full text-[12px] font-bold"
            style={{ background: "#eef0fe", color: "#4338ca" }}>
            {items.length}
          </span>
          <div className="ml-auto">
            <button onClick={handleAdd}
              className="flex items-center gap-2 h-9 px-4 rounded-[10px] text-[13.5px] font-bold text-white hover:opacity-90 transition-opacity"
              style={{ background: "linear-gradient(135deg,#6366f1,#4338ca)" }}>
              <span className="text-base leading-none">+</span>항목 추가
            </button>
          </div>
        </div>
      </div>

      {/* 검색 + 편집 액션 버튼 */}
      <div className="px-7 pb-4 flex items-center gap-3">
        <div className="flex items-center gap-2 h-10 px-3 rounded-[10px] border max-w-sm"
          style={{ background: "#fff", borderColor: "#e2e5ec" }}>
          <span style={{ color: "#a5abba" }}>🔍</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="산출물명 · 설명 검색"
            className="flex-1 text-[13px] outline-none bg-transparent"
            style={{ color: "#242a38" }}
          />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={() => editingId && handleDelete(editingId)}
            disabled={!editingId || isNew === true}
            className="h-9 px-3.5 rounded-[9px] text-[12.5px] font-bold border disabled:opacity-30"
            style={{ borderColor: confirmDelete ? "#fca5a5" : "#e2e5ec", color: confirmDelete ? "#e11d48" : "#9298a8", background: confirmDelete ? "#fee2e2" : "#fff" }}>
            {confirmDelete ? "확인삭제" : "삭제"}
          </button>
          <button
            onClick={handleCancel}
            disabled={!editingId}
            className="h-9 px-3.5 rounded-[9px] text-[12.5px] font-semibold border disabled:opacity-30"
            style={{ borderColor: "#e2e5ec", color: "#9298a8", background: "#fff" }}>
            취소
          </button>
          <button
            onClick={() => draft && handleSave(draft)}
            disabled={!draft?.name.trim()}
            className="h-9 px-4 rounded-[9px] text-[13px] font-bold text-white disabled:opacity-30"
            style={{ background: "linear-gradient(135deg,#6366f1,#4338ca)" }}>
            저장
          </button>
        </div>
      </div>

      {/* 목록 */}
      <DeliverableListView
        items={filtered}
        projectId={projectId}
        editingId={editingId}
        draft={draft}
        setDraft={setDraft}
        onStartEdit={startEdit}
        onCancel={handleCancel}
        onSave={handleSave}
        onDelete={(id) => handleDelete(id)}
      />
    </>
  );
}
