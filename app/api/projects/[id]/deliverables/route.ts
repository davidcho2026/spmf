import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/sqlite";
import { nanoid } from "nanoid";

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

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const rows = db.prepare(
      `SELECT * FROM Deliverable WHERE projectId = ? ORDER BY sortOrder ASC`
    ).all(id) as Record<string, unknown>[];
    return NextResponse.json(rows.map(toItem));
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const body = await req.json();
    const maxRow = db.prepare(`SELECT MAX(sortOrder) as m FROM Deliverable WHERE projectId = ?`).get(id) as { m: number | null };
    const sortOrder = (maxRow.m ?? 0) + 1;
    const newId = nanoid();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO Deliverable (id, projectId, sortOrder, name, description, templateFile, outputFile, outputLink, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(newId, id, sortOrder, body.name ?? "", body.description ?? null, body.templateFile ?? null, body.outputFile ?? null, body.outputLink ?? null, now, now);

    const item = db.prepare(`SELECT * FROM Deliverable WHERE id = ?`).get(newId) as Record<string, unknown>;
    return NextResponse.json(toItem(item), { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
