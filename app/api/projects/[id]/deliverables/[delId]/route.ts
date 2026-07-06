import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/sqlite";

function toItem(row: Record<string, unknown>) {
  return {
    id:           row.id,
    projectId:    row.projectId,
    sortOrder:    row.sortOrder,
    name:         row.name,
    description:  row.description  ?? null,
    templateFile: row.templateFile ?? null,
    outputFile:   row.outputFile   ?? null,
    outputLink:   row.outputLink   ?? null,
    createdAt:    row.createdAt,
    updatedAt:    row.updatedAt,
  };
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string; delId: string }> }) {
  const { id, delId } = await params;
  try {
    const body = await req.json();
    const before = db.prepare(`SELECT * FROM Deliverable WHERE id = ? AND projectId = ?`).get(delId, id) as Record<string, unknown> | undefined;
    if (!before) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const now = new Date().toISOString();
    db.prepare(`
      UPDATE Deliverable SET
        name         = ?,
        description  = ?,
        templateFile = ?,
        outputFile   = ?,
        outputLink   = ?,
        updatedAt    = ?
      WHERE id = ? AND projectId = ?
    `).run(
      body.name         !== undefined ? body.name         : before.name,
      body.description  !== undefined ? body.description  : before.description,
      body.templateFile !== undefined ? body.templateFile : before.templateFile,
      body.outputFile   !== undefined ? body.outputFile   : before.outputFile,
      body.outputLink   !== undefined ? body.outputLink   : before.outputLink,
      now, delId, id,
    );

    const updated = db.prepare(`SELECT * FROM Deliverable WHERE id = ?`).get(delId) as Record<string, unknown>;
    return NextResponse.json(toItem(updated));
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string; delId: string }> }) {
  const { delId } = await params;
  try {
    db.prepare(`DELETE FROM Deliverable WHERE id = ?`).run(delId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
