"use client";

import { useState } from "react";
import type { WBSItem } from "@prisma/client";
import { WBSStatCards } from "./WBSStatCards";
import { WBSListView } from "./WBSListView";
import { WBSGanttView } from "./WBSGanttView";
import { WBSFormModal } from "./WBSFormModal";

function computeStats(items: WBSItem[]) {
  const leafItems = items.filter((i) => i.level === 2 || !items.some((j) => j.parentId === i.id));
  const done = leafItems.filter((t) => t.status === "done").length;
  const doing = leafItems.filter((t) => t.status === "doing").length;
  const todo = leafItems.filter((t) => t.status === "todo").length;
  const delay = leafItems.filter((t) => t.status === "delay").length;
  const avg = leafItems.length ? Math.round(leafItems.reduce((s, t) => s + t.progress, 0) / leafItems.length) : 0;
  return { total: leafItems.length, done, doing, todo, delay, avg };
}

type View = "list" | "gantt";

export function WBSPageClient({
  initialItems,
  projectId,
  projectName,
}: {
  initialItems: WBSItem[];
  projectId: string;
  projectName: string;
}) {
  const [items, setItems] = useState<WBSItem[]>(initialItems);
  const [view, setView] = useState<View>("list");
  const [editItem, setEditItem] = useState<WBSItem | undefined>();
  const [showForm, setShowForm] = useState(false);

  const stats = computeStats(items);

  function openCreate() { setEditItem(undefined); setShowForm(true); }
  function openEdit(item: WBSItem) { setEditItem(item); setShowForm(true); }
  function closeForm() { setShowForm(false); setEditItem(undefined); }

  async function handleSubmit(form: Partial<WBSItem> & { parentId?: string | null }) {
    if (editItem) {
      const res = await fetch(`/api/projects/${projectId}/wbs/${editItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const updated: WBSItem = await res.json();
        setItems((ts) => ts.map((t) => (t.id === updated.id ? updated : t)));
        closeForm();
      }
    } else {
      const res = await fetch(`/api/projects/${projectId}/wbs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const item: WBSItem = await res.json();
        setItems((ts) => [...ts, item]);
        closeForm();
      }
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/projects/${projectId}/wbs/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((ts) => ts.filter((t) => t.id !== id && t.parentId !== id));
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
          <span>WBS</span>
        </div>
        <div className="flex items-center gap-3.5 flex-wrap">
          <h1 className="text-[22px] font-extrabold tracking-tight" style={{ color: "#1a1e2b" }}>WBS</h1>
          <span className="inline-flex items-center justify-center h-6 min-w-[30px] px-2 rounded-full text-[12px] font-bold" style={{ background: "#eef0fe", color: "#4338ca" }}>
            {items.length}
          </span>
          <div className="ml-auto flex items-center gap-2.5">
            <div className="flex items-center rounded-[10px] p-1 gap-1" style={{ background: "#eceef3" }}>
              {(["list", "gantt"] as View[]).map((v) => (
                <button key={v} onClick={() => setView(v)} className="h-8 px-[14px] rounded-[8px] text-[13px] font-bold transition-all"
                  style={{ background: view === v ? "#fff" : "transparent", color: view === v ? "#3b3f52" : "#7a8194", boxShadow: view === v ? "0 1px 3px rgba(20,25,40,.11)" : "none" }}>
                  {v === "list" ? "목록" : "간트"}
                </button>
              ))}
            </div>
            <button onClick={openCreate}
              className="flex items-center gap-2 h-9 px-4 rounded-[10px] text-[13.5px] font-bold text-white hover:opacity-90"
              style={{ background: "linear-gradient(135deg,#6366f1,#4338ca)" }}>
              <span className="text-base leading-none">+</span>
              신규 항목
            </button>
          </div>
        </div>
      </div>

      <WBSStatCards stats={stats} />

      {view === "list"
        ? <WBSListView items={items} onEdit={openEdit} />
        : <WBSGanttView items={items} />
      }

      {showForm && (
        <WBSFormModal
          parents={items}
          editItem={editItem}
          hasChildren={!!editItem && items.some((i) => i.parentId === editItem.id)}
          onClose={closeForm}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
        />
      )}
    </>
  );
}
