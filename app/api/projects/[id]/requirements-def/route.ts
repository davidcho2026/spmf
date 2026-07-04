import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/sqlite";
import { nanoid } from "nanoid";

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

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const rows = db.prepare(
      `SELECT * FROM Requirement WHERE projectId = ? ORDER BY sortOrder ASC`
    ).all(id) as Record<string, unknown>[];
    return NextResponse.json(rows.map(toItem));
  } catch (e) {
    console.error("[requirements-def GET]", e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const body = await req.json();

    const maxRow = db.prepare(
      `SELECT MAX(sortOrder) as m FROM Requirement WHERE projectId = ?`
    ).get(id) as { m: number | null };
    const sortOrder = (maxRow.m ?? 0) + 1;

    const newId = nanoid();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO Requirement
        (id, projectId, sortOrder, category, classif, rfpNo, subNo, name, subName, detail, acceptance, output, updatedBy, createdAt, updatedAt)
      VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      newId, id, sortOrder,
      body.category   ?? "기능",
      body.classif    ?? null,
      body.rfpNo      ?? null,
      body.subNo      ?? null,
      body.name,
      body.subName    ?? null,
      body.detail     ?? null,
      body.acceptance ?? "수용",
      body.output     ?? null,
      body.updatedBy  ?? null,
      now, now,
    );

    const item = db.prepare(`SELECT * FROM Requirement WHERE id = ?`).get(newId) as Record<string, unknown>;
    return NextResponse.json(toItem(item), { status: 201 });
  } catch (e) {
    console.error("[requirements-def POST]", e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
