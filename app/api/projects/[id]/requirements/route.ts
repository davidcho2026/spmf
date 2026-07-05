import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/sqlite";
import { nanoid } from "nanoid";

function toItem(row: Record<string, unknown>) {
  return {
    id:          row.id,
    projectId:   row.projectId,
    sortOrder:   row.sortOrder,
    iaId:        row.iaId,
    systemType:  row.systemType,
    status:      row.status,
    menuPath:    row.menuPath    ?? null,
    name:        row.name,
    detail:      row.detail      ?? null,
    review:      row.review      ?? null,
    confirmed:   row.confirmed   ?? null,
    importance:  row.importance,
    files:       row.files       ?? null,
    requester:   row.requester   ?? null,
    receiver:    row.receiver    ?? null,
    requestDate: row.requestDate ?? null,
    dueDate:     row.dueDate     ?? null,
    targetDate:  row.targetDate  ?? null,
    progress:    (row.progress as number) ?? 0,
    createdAt:   row.createdAt,
    updatedAt:   row.updatedAt,
  };
}

function generateIaId(projectId: string): string {
  const row = db.prepare(
    `SELECT iaId FROM RequirementSpec WHERE projectId = ? ORDER BY sortOrder DESC LIMIT 1`
  ).get(projectId) as { iaId: string } | undefined;

  if (!row) return "IA-001";
  const match = row.iaId.match(/IA-(\d+)$/);
  if (!match) return "IA-001";
  const next = parseInt(match[1], 10) + 1;
  return `IA-${String(next).padStart(3, "0")}`;
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const rows = db.prepare(
      `SELECT * FROM RequirementSpec WHERE projectId = ? ORDER BY sortOrder ASC`
    ).all(id) as Record<string, unknown>[];
    return NextResponse.json(rows.map(toItem));
  } catch (e) {
    console.error("[requirements GET]", e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const body = await req.json();

    const maxRow = db.prepare(
      `SELECT MAX(sortOrder) as m FROM RequirementSpec WHERE projectId = ?`
    ).get(id) as { m: number | null };
    const sortOrder = (maxRow.m ?? 0) + 1;

    const newId = nanoid();
    const iaId = generateIaId(id);
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO RequirementSpec
        (id, projectId, sortOrder, iaId, systemType, status, menuPath, name, detail, review, confirmed, importance, files, requester, receiver, requestDate, dueDate, targetDate, progress, createdAt, updatedAt)
      VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      newId, id, sortOrder,
      iaId,
      body.systemType  ?? "선택",
      body.status      ?? "요청접수",
      body.menuPath    ?? null,
      body.name,
      body.detail      ?? null,
      body.review      ?? null,
      body.confirmed   ?? null,
      body.importance  ?? "중",
      body.files       ?? null,
      body.requester   ?? null,
      body.receiver    ?? null,
      body.requestDate ?? null,
      body.dueDate     ?? null,
      body.targetDate  ?? null,
      body.progress    ?? 0,
      now, now,
    );

    const item = db.prepare(`SELECT * FROM RequirementSpec WHERE id = ?`).get(newId) as Record<string, unknown>;
    return NextResponse.json(toItem(item), { status: 201 });
  } catch (e) {
    console.error("[requirements POST]", e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
