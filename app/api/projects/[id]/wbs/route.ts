import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const items = await prisma.wBSItem.findMany({
    where: { projectId: id },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();

  const maxSort = await prisma.wBSItem.aggregate({
    where: { projectId: id, parentId: body.parentId ?? null },
    _max: { sortOrder: true },
  });
  const sortOrder = (maxSort._max.sortOrder ?? 0) + 1;

  // 코드 자동 생성
  let code = body.code;
  if (!code) {
    const siblings = await prisma.wBSItem.count({
      where: { projectId: id, parentId: body.parentId ?? null },
    });
    if (body.parentId) {
      const parent = await prisma.wBSItem.findUnique({ where: { id: body.parentId } });
      code = `${parent?.code ?? "0"}.${siblings + 1}`;
    } else {
      code = String(siblings + 1);
    }
  }

  const item = await prisma.wBSItem.create({
    data: {
      projectId: id,
      parentId: body.parentId ?? null,
      code,
      name: body.name,
      level: body.level ?? 1,
      phase: body.phase ?? null,
      assignee: body.assignee ?? null,
      priority: body.priority ?? "보통",
      status: body.status ?? "todo",
      progress: body.progress ?? 0,
      startDate: body.startDate ? new Date(body.startDate) : null,
      endDate: body.endDate ? new Date(body.endDate) : null,
      description: body.description ?? null,
      sortOrder,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
