import type { Task } from "@prisma/client";

export type StatusKey = "done" | "delay" | "doing" | "todo";

export function computeTaskStatus(task: Pick<Task, "progress" | "startDate" | "endDate">): StatusKey {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (task.progress >= 100) return "done";

  const start = task.startDate ? new Date(task.startDate) : null;
  const end   = task.endDate   ? new Date(task.endDate)   : null;
  if (start) start.setHours(0, 0, 0, 0);
  if (end)   end.setHours(0, 0, 0, 0);

  if (end && today > end) return "delay";
  if (start && end && today >= start && today <= end) return "doing";
  return "todo";
}
