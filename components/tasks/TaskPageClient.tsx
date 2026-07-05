"use client";

import { useState, useMemo } from "react";
import type { Task } from "@prisma/client";
import { TaskStatCards } from "./TaskStatCards";
import { TaskListView } from "./TaskListView";
import { TaskGanttView } from "./TaskGanttView";
import { TaskFormModal } from "./TaskFormModal";
import { computeTaskStatus } from "@/lib/taskStatus";

function computeStats(tasks: Task[]) {
  const statuses = tasks.map((t) => computeTaskStatus(t));
  const done  = statuses.filter((s) => s === "done").length;
  const doing = statuses.filter((s) => s === "doing").length;
  const todo  = statuses.filter((s) => s === "todo").length;
  const delay = statuses.filter((s) => s === "delay").length;
  const avg = tasks.length ? Math.round(tasks.reduce((s, t) => s + t.progress, 0) / tasks.length) : 0;
  return { total: tasks.length, done, doing, todo, delay, avg };
}

type View = "list" | "gantt";

export function TaskPageClient({
  initialTasks,
  projectId,
  projectName,
  projectStartDate,
  projectEndDate,
}: {
  initialTasks: Task[];
  projectId: string;
  projectName: string;
  projectStartDate: string | null;
  projectEndDate: string | null;
}) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [view, setView] = useState<View>("list");
  const [editTask, setEditTask] = useState<Task | undefined>();
  const [showForm, setShowForm] = useState(false);

  // 공통 필터 state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("전체");
  const [assigneeFilter, setAssigneeFilter] = useState("전체");

  const stats = computeStats(tasks);
  const assignees = ["전체", ...Array.from(new Set(tasks.map((t) => t.assignee).filter(Boolean) as string[]))];

  const filteredTasks = useMemo(() => tasks.filter((t) => {
    const matchSearch = !search || t.name.includes(search) || (t.assignee ?? "").includes(search);
    const matchStatus = statusFilter === "전체" || computeTaskStatus(t) === statusFilter;
    const matchAssignee = assigneeFilter === "전체" || t.assignee === assigneeFilter;
    return matchSearch && matchStatus && matchAssignee;
  }), [tasks, search, statusFilter, assigneeFilter]);

  function openCreate() { setEditTask(undefined); setShowForm(true); }
  function openEdit(task: Task) { setEditTask(task); setShowForm(true); }
  function closeForm() { setShowForm(false); setEditTask(undefined); }

  async function handleSubmit(form: Partial<Task>) {
    if (editTask) {
      const res = await fetch(`/api/projects/${projectId}/tasks/${editTask.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const updated: Task = await res.json();
        setTasks((ts) => ts.map((t) => (t.id === updated.id ? updated : t)));
        closeForm();
      }
    } else {
      const res = await fetch(`/api/projects/${projectId}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const task: Task = await res.json();
        setTasks((ts) => [...ts, task]);
        closeForm();
      }
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/projects/${projectId}/tasks/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTasks((ts) => ts.filter((t) => t.id !== id));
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
          <span>업무 TASK</span>
        </div>
        <div className="flex items-center gap-3.5 flex-wrap">
          <h1 className="text-[22px] font-extrabold tracking-tight" style={{ color: "#1a1e2b" }}>
            업무 TASK
          </h1>
          <span className="inline-flex items-center justify-center h-6 min-w-[30px] px-2 rounded-full text-[12px] font-bold" style={{ background: "#eef0fe", color: "#4338ca" }}>
            {tasks.length}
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
              className="flex items-center gap-2 h-9 px-4 rounded-[10px] text-[13.5px] font-bold text-white transition-opacity hover:opacity-90"
              style={{ background: "linear-gradient(135deg,#6366f1,#4338ca)" }}>
              <span className="text-base leading-none">+</span>
              신규 TASK
            </button>
          </div>
        </div>
      </div>

      <TaskStatCards stats={stats} />

      {/* 공통 필터 바 */}
      <div className="flex flex-wrap items-center gap-2.5 px-7 pb-4">
        <div className="flex items-center gap-2 flex-1 min-w-[180px] max-w-xs h-10 px-3 rounded-[10px] border"
          style={{ background: "#fff", borderColor: "#e2e5ec" }}>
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
        {(search || statusFilter !== "전체" || assigneeFilter !== "전체") && (
          <button
            onClick={() => { setSearch(""); setStatusFilter("전체"); setAssigneeFilter("전체"); }}
            className="h-10 px-3.5 rounded-[10px] border text-[13px] font-semibold"
            style={{ background: "#fff", borderColor: "#e2e5ec", color: "#e11d48" }}
          >
            초기화
          </button>
        )}
        <span className="text-[12.5px] font-semibold ml-1" style={{ color: "#9298a8" }}>
          {filteredTasks.length} / {tasks.length}건
        </span>
      </div>

      {view === "list" ? (
        <TaskListView tasks={filteredTasks} onEdit={openEdit} />
      ) : (
        <TaskGanttView
          tasks={filteredTasks}
          projectStartDate={projectStartDate}
          projectEndDate={projectEndDate}
        />
      )}

      {showForm && (
        <TaskFormModal
          projectId={projectId}
          editTask={editTask}
          onClose={closeForm}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
        />
      )}
    </>
  );
}
