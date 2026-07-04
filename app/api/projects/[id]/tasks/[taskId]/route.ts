import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string; taskId: string }> }) {
  const { id, taskId } = await params;
  const body = await req.json();

  const before = await prisma.task.findUnique({ where: { id: taskId } });
  if (!before || before.projectId !== id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: {
      name: body.name ?? before.name,
      phase: body.phase !== undefined ? body.phase : before.phase,
      assignee: body.assignee !== undefined ? body.assignee : before.assignee,
      priority: body.priority ?? before.priority,
      status: body.status ?? before.status,
      progress: body.progress !== undefined ? body.progress : before.progress,
      startDate: body.startDate !== undefined ? (body.startDate ? new Date(body.startDate) : null) : before.startDate,
      endDate: body.endDate !== undefined ? (body.endDate ? new Date(body.endDate) : null) : before.endDate,
      description: body.description !== undefined ? body.description : before.description,
    },
  });

  // 변경된 필드 히스토리 기록
  const fields = ["name", "phase", "assignee", "priority", "status", "progress"] as const;
  for (const f of fields) {
    const oldVal = String(before[f] ?? "");
    const newVal = String(updated[f] ?? "");
    if (oldVal !== newVal) {
      await prisma.taskHistory.create({
        data: { taskId, field: f, oldValue: oldVal, newValue: newVal },
      });
    }
  }

  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string; taskId: string }> }) {
  const { taskId } = await params;
  await prisma.task.delete({ where: { id: taskId } });
  return NextResponse.json({ ok: true });
}
