import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tasks = await prisma.task.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();

  const count = await prisma.task.count({ where: { projectId: id } });
  const code = body.code || `TASK-${String(count + 1).padStart(3, "0")}`;

  const task = await prisma.task.create({
    data: {
      projectId: id,
      code,
      name: body.name,
      phase: body.phase ?? null,
      assignee: body.assignee ?? null,
      priority: body.priority ?? "보통",
      status: body.status ?? "todo",
      progress: body.progress ?? 0,
      startDate: body.startDate ? new Date(body.startDate) : null,
      endDate: body.endDate ? new Date(body.endDate) : null,
      description: body.description ?? null,
    },
  });
  return NextResponse.json(task, { status: 201 });
}
