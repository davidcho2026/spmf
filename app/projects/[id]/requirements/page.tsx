import { prisma } from "@/lib/db";
import { db } from "@/lib/sqlite";
import { notFound } from "next/navigation";
import { ReqSpecPageClient } from "@/components/requirements-spec/ReqSpecPageClient";

export const dynamic = "force-dynamic";

export default async function RequirementsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) notFound();

  const rows = db.prepare(
    `SELECT * FROM RequirementSpec WHERE projectId = ? ORDER BY sortOrder ASC`
  ).all(id) as Record<string, unknown>[];

  const mapped = rows.map((r) => ({
    id:          r.id as string,
    projectId:   r.projectId as string,
    sortOrder:   r.sortOrder as number,
    iaId:        r.iaId as string,
    systemType:  r.systemType as string,
    status:      r.status as string,
    menuPath:    (r.menuPath    ?? null) as string | null,
    name:        r.name as string,
    detail:      (r.detail      ?? null) as string | null,
    review:      (r.review      ?? null) as string | null,
    confirmed:   (r.confirmed   ?? null) as string | null,
    importance:  r.importance as string,
    files:       (r.files       ?? null) as string | null,
    requester:   (r.requester   ?? null) as string | null,
    receiver:    (r.receiver    ?? null) as string | null,
    requestDate: (r.requestDate ?? null) as string | null,
    dueDate:     (r.dueDate    ?? null) as string | null,
    targetDate:  (r.targetDate ?? null) as string | null,
    progress:    (r.progress   ?? 0)    as number,
    createdAt:   r.createdAt as string,
    updatedAt:   r.updatedAt as string,
  }));

  return (
    <ReqSpecPageClient
      initialItems={mapped}
      projectId={id}
      projectName={project.name}
    />
  );
}
