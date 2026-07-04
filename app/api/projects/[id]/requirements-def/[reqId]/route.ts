import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/sqlite";

function toItem(row: Record<string, unknown>) {
  return {
    id:         row.id,
    projectId:  row.projectId,
    sortOrder:  row.sortOrder,
    category:   row.category,
    classif:    row.classif   ?? null,
    rfpNo:      row.rfpNo     ?? null,
    subNo:      row.subNo     ?? null,
    name:       row.name,
    subName:    row.subName   ?? null,
    detail:     row.detail    ?? null,
    acceptance: row.acceptance,
    output:     row.output    ?? null,
    updatedBy:  row.updatedBy ?? null,
    createdAt:  row.createdAt,
    updatedAt:  row.updatedAt,
  };
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string; reqId: string }> }) {
  const { id, reqId } = await params;
  try {
    const body = await req.json();

    const before = db.prepare(
      `SELECT * FROM Requirement WHERE id = ? AND projectId = ?`
    ).get(reqId, id) as Record<string, unknown> | undefined;

    if (!before) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const now = new Date().toISOString();

    db.prepare(`
      UPDATE Requirement SET
        category   = ?,
        classif    = ?,
        rfpNo      = ?,
        subNo      = ?,
        name       = ?,
        subName    = ?,
        detail     = ?,
        acceptance = ?,
        output     = ?,
        updatedBy  = ?,
        updatedAt  = ?
      WHERE id = ? AND projectId = ?
    `).run(
      body.category   !== undefined ? body.category   : before.category,
      body.classif    !== undefined ? body.classif    : before.classif,
      body.rfpNo      !== undefined ? body.rfpNo      : before.rfpNo,
      body.subNo      !== undefined ? body.subNo      : before.subNo,
      body.name       !== undefined ? body.name       : before.name,
      body.subName    !== undefined ? body.subName    : before.subName,
      body.detail     !== undefined ? body.detail     : before.detail,
      body.acceptance !== undefined ? body.acceptance : before.acceptance,
      body.output     !== undefined ? body.output     : before.output,
      body.updatedBy  !== undefined ? body.updatedBy  : before.updatedBy,
      now,
      reqId, id,
    );

    const updated = db.prepare(`SELECT * FROM Requirement WHERE id = ?`).get(reqId) as Record<string, unknown>;
    return NextResponse.json(toItem(updated));
  } catch (e) {
    console.error("[requirements-def PUT]", e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string; reqId: string }> }) {
  const { reqId } = await params;
  try {
    db.prepare(`DELETE FROM Requirement WHERE id = ?`).run(reqId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[requirements-def DELETE]", e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
