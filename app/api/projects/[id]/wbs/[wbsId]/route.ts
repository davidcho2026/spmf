import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string; wbsId: string }> }) {
  const { id, wbsId } = await params;
  const body = await req.json();

  const before = await prisma.wBSItem.findUnique({ where: { id: wbsId } });
  if (!before || before.projectId !== id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const updated = await prisma.wBSItem.update({
    where: { id: wbsId },
    data: {
      name: body.name ?? before.name,
      phase: body.phase !== undefined ? body.phase : before.phase,
      assignee: body.assignee !== undefined ? body.assignee : before.assignee,
      priority: body.priority ?? before.priority,
      status: body.status ?? before.status,
      progress: body.progress !== undefined ? body.progress : before.progress,
      startDate: body.startDate !== undefined ? (body.startDate ? new Date(body.startDate) : null) : before.startDate,
      endDate: body.endDate !== undefined ? (body.endDate ? new Date(body.endDate) : null) : before.endDate,
      planStartDate: body.planStartDate !== undefined ? (body.planStartDate ? new Date(body.planStartDate) : null) : before.planStartDate,
      planEndDate: body.planEndDate !== undefined ? (body.planEndDate ? new Date(body.planEndDate) : null) : before.planEndDate,
      description: body.description !== undefined ? body.description : before.description,
    },
  });

  const fields = ["name", "phase", "assignee", "priority", "status", "progress"] as const;
  for (const f of fields) {
    const oldVal = String(before[f] ?? "");
    const newVal = String(updated[f] ?? "");
    if (oldVal !== newVal) {
      await prisma.wBSHistory.create({
        data: { wbsItemId: wbsId, field: f, oldValue: oldVal, newValue: newVal },
      });
    }
  }

  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string; wbsId: string }> }) {
  const { wbsId } = await params;
  // 자식도 함께 삭제
  await prisma.wBSItem.deleteMany({ where: { parentId: wbsId } });
  await prisma.wBSItem.delete({ where: { id: wbsId } });
  return NextResponse.json({ ok: true });
}
