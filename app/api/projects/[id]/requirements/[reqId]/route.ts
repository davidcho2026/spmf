import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/sqlite";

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

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string; reqId: string }> }) {
  const { id, reqId } = await params;
  try {
    const body = await req.json();

    const before = db.prepare(
      `SELECT * FROM RequirementSpec WHERE id = ? AND projectId = ?`
    ).get(reqId, id) as Record<string, unknown> | undefined;

    if (!before) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const now = new Date().toISOString();

    db.prepare(`
      UPDATE RequirementSpec SET
        systemType  = ?,
        status      = ?,
        menuPath    = ?,
        name        = ?,
        detail      = ?,
        review      = ?,
        confirmed   = ?,
        importance  = ?,
        files       = ?,
        requester   = ?,
        receiver    = ?,
        requestDate = ?,
        dueDate     = ?,
        targetDate  = ?,
        progress    = ?,
        updatedAt   = ?
      WHERE id = ? AND projectId = ?
    `).run(
      body.systemType  !== undefined ? body.systemType  : before.systemType,
      body.status      !== undefined ? body.status      : before.status,
      body.menuPath    !== undefined ? body.menuPath    : before.menuPath,
      body.name        !== undefined ? body.name        : before.name,
      body.detail      !== undefined ? body.detail      : before.detail,
      body.review      !== undefined ? body.review      : before.review,
      body.confirmed   !== undefined ? body.confirmed   : before.confirmed,
      body.importance  !== undefined ? body.importance  : before.importance,
      body.files       !== undefined ? body.files       : before.files,
      body.requester   !== undefined ? body.requester   : before.requester,
      body.receiver    !== undefined ? body.receiver    : before.receiver,
      body.requestDate !== undefined ? body.requestDate : before.requestDate,
      body.dueDate     !== undefined ? body.dueDate     : before.dueDate,
      body.targetDate  !== undefined ? body.targetDate  : before.targetDate,
      body.progress    !== undefined ? body.progress    : before.progress,
      now,
      reqId, id,
    );

    const updated = db.prepare(`SELECT * FROM RequirementSpec WHERE id = ?`).get(reqId) as Record<string, unknown>;
    return NextResponse.json(toItem(updated));
  } catch (e) {
    console.error("[requirements PUT]", e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string; reqId: string }> }) {
  const { reqId } = await params;
  try {
    db.prepare(`DELETE FROM RequirementSpec WHERE id = ?`).run(reqId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[requirements DELETE]", e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
