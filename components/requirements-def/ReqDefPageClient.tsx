"use client";

import { useState } from "react";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { ReqDefListView } from "./ReqDefListView";
import { ReqDefFormModal } from "./ReqDefFormModal";

type ReqItem = {
  id: string;
  category: string;
  classif?: string | null;
  rfpNo?: string | null;
  subNo?: string | null;
  name: string;
  subName?: string | null;
  detail?: string | null;
  acceptance: string;
  output?: string | null;
  updatedBy?: string | null;
  updatedAt?: string | Date | null;
};

export function ReqDefPageClient({
  initialItems,
  projectId,
  projectName,
}: {
  initialItems: ReqItem[];
  projectId: string;
  projectName: string;
}) {
  const [items, setItems] = useState<ReqItem[]>(initialItems);
  const [editItem, setEditItem] = useState<ReqItem | undefined>();
  const [showForm, setShowForm] = useState(false);
  const currentUser = useCurrentUser();

  function openCreate() { setEditItem(undefined); setShowForm(true); }
  function openEdit(item: ReqItem) { setEditItem(item); setShowForm(true); }
  function closeForm() { setShowForm(false); setEditItem(undefined); }

  async function handleSubmit(form: Partial<ReqItem>) {
    // 최종수정자는 항상 현재 로그인 사용자로 자동 설정
    const payload = { ...form, updatedBy: currentUser };
    if (editItem) {
      const res = await fetch(`/api/projects/${projectId}/requirements-def/${editItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const updated: ReqItem = await res.json();
        setItems((ts) => ts.map((t) => (t.id === updated.id ? updated : t)));
        closeForm();
        alert("수정 등록되었습니다.");
      } else {
        alert("수정에 실패했습니다. 다시 시도해주세요.");
      }
    } else {
      const res = await fetch(`/api/projects/${projectId}/requirements-def`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const item: ReqItem = await res.json();
        setItems((ts) => [...ts, item]);
        closeForm();
      } else {
        alert("등록에 실패했습니다. 다시 시도해주세요.");
      }
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/projects/${projectId}/requirements-def/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((ts) => ts.filter((t) => t.id !== id));
      closeForm();
    }
  }

  return (
    <>
      {/* 페이지 헤더 */}
      <div className="px-7 pt-7 pb-5">
        <div className="flex items-center gap-2 mb-1 text-xs font-semibold" style={{ color: "#a0a8bb" }}>
          <span>{projectName}</span>
          <span>›</span>
          <span>요구사항 정의서</span>
        </div>
        <div className="flex items-center gap-3.5 flex-wrap">
          <h1 className="text-[22px] font-extrabold tracking-tight" style={{ color: "#1a1e2b" }}>
            요구사항 정의서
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

      <ReqDefListView items={items} onEdit={openEdit} />

      {showForm && (
        <ReqDefFormModal
          editItem={editItem}
          allItems={items}
          currentUser={currentUser}
          onClose={closeForm}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
        />
      )}
    </>
  );
}
