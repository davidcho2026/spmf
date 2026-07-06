"use client";

import { useState } from "react";
import { ReqSpecListView } from "./ReqSpecListView";
import { ReqSpecFormModal } from "./ReqSpecFormModal";
import type { IaItem } from "./ReqSpecListView";

export function ReqSpecPageClient({
  initialItems,
  projectId,
  projectName,
}: {
  initialItems: IaItem[];
  projectId: string;
  projectName: string;
}) {
  const [items, setItems] = useState<IaItem[]>(initialItems);
  const [editItem, setEditItem] = useState<IaItem | undefined>();
  const [showForm, setShowForm] = useState(false);

  function openCreate() { setEditItem(undefined); setShowForm(true); }
  function openEdit(item: IaItem) { setEditItem(item); setShowForm(true); }
  function closeForm() { setShowForm(false); setEditItem(undefined); }

  async function handleSubmit(form: Partial<IaItem>) {
    if (editItem) {
      const res = await fetch(`/api/projects/${projectId}/requirements/${editItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const updated: IaItem = await res.json();
        setItems((ts) => ts.map((t) => (t.id === updated.id ? updated : t)));
        closeForm();
        alert("수정 등록되었습니다.");
      } else {
        alert("수정에 실패했습니다. 다시 시도해주세요.");
      }
    } else {
      const res = await fetch(`/api/projects/${projectId}/requirements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const item: IaItem = await res.json();
        setItems((ts) => [...ts, item]);
        closeForm();
      } else {
        alert("등록에 실패했습니다. 다시 시도해주세요.");
      }
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/projects/${projectId}/requirements/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((ts) => ts.filter((t) => t.id !== id));
      closeForm();
    }
  }

  return (
    <>
      <div className="px-7 pt-7 pb-5">
        <div className="flex items-center gap-2 mb-1 text-xs font-semibold" style={{ color: "#a0a8bb" }}>
          <span>{projectName}</span>
          <span>›</span>
          <span>요구사항 명세서</span>
        </div>
        <div className="flex items-center gap-3.5 flex-wrap">
          <h1 className="text-[22px] font-extrabold tracking-tight" style={{ color: "#1a1e2b" }}>
            요구사항 명세서
          </h1>
          <span className="inline-flex items-center justify-center h-6 min-w-[30px] px-2 rounded-full text-[12px] font-bold"
            style={{ background: "#eef0fe", color: "#4338ca" }}>
            {items.length}
          </span>
          <div className="ml-auto">
            <button onClick={openCreate}
              className="flex items-center gap-2 h-9 px-4 rounded-[10px] text-[13.5px] font-bold text-white hover:opacity-90"
              style={{ background: "linear-gradient(135deg,#6366f1,#4338ca)" }}>
              <span className="text-base leading-none">+</span>
              신규 등록
            </button>
          </div>
        </div>
      </div>

      <ReqSpecListView items={items} onEdit={openEdit} />

      {showForm && (
        <ReqSpecFormModal
          editItem={editItem}
          onClose={closeForm}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
        />
      )}
    </>
  );
}
