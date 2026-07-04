"use client";

import { useState } from "react";
import type { Task } from "@prisma/client";
import { TaskStatCards } from "./TaskStatCards";
import { TaskListView } from "./TaskListView";
import { TaskGanttView } from "./TaskGanttView";
import { TaskFormModal } from "./TaskFormModal";

function computeStats(tasks: Task[]) {
  const done = tasks.filter((t) => t.status === "done").length;
  const doing = tasks.filter((t) => t.status === "doing").length;
  const todo = tasks.filter((t) => t.status === "todo").length;
  const delay = tasks.filter((t) => t.status === "delay").length;
  const avg = tasks.length ? Math.round(tasks.reduce((s, t) => s + t.progress, 0) / tasks.length) : 0;
  return { total: tasks.length, done, doing, todo, delay, avg };
}

type View = "list" | "gantt";

export function TaskPageClient({
  initialTasks,
  projectId,
  projectName,
}: {
  initialTasks: Task[];
  projectId: string;
  projectName: string;
}) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [view, setView] = useState<View>("list");
  const [editTask, setEditTask] = useState<Task | undefined>();
  const [showForm, setShowForm] = useState(false);

  const stats = computeStats(tasks);

  function openCreate() { setEditTask(undefined); setShowForm(true); }
  function openEdit(task: Task) { setEditTask(task); setShowForm(true); }
  function closeForm() { setShowForm(false); setEditTask(undefined); }

  async function handleStatusChange(taskId: string, status: string) {
    const prev = tasks;
    setTasks((ts) => ts.map((t) => (t.id === taskId ? { ...t, status } : t)));
    try {
      const res = await fetch(`/api/projects/${projectId}/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      const updated: Task = await res.json();
      setTasks((ts) => ts.map((t) => (t.id === updated.id ? updated : t)));
    } catch {
      setTasks(prev);
    }
  }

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

      {view === "list" ? (
        <TaskListView tasks={tasks} onStatusChange={handleStatusChange} onEdit={openEdit} />
      ) : (
        <TaskGanttView tasks={tasks} />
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
