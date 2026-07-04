import { prisma } from "@/lib/db";
import { db } from "@/lib/sqlite";
import { notFound } from "next/navigation";
import { ReqDefPageClient } from "@/components/requirements-def/ReqDefPageClient";

export const dynamic = "force-dynamic";

export default async function ReqDefPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) notFound();

  // Prisma 클라이언트가 updatedBy 등 신규 필드를 모르므로 SQLite 직접 조회
  const items = db.prepare(
    `SELECT * FROM Requirement WHERE projectId = ? ORDER BY sortOrder ASC`
  ).all(id) as Record<string, unknown>[];

  const mapped = items.map((r) => ({
    id:         r.id as string,
    projectId:  r.projectId as string,
    sortOrder:  r.sortOrder as number,
    category:   r.category as string,
    classif:    (r.classif   ?? null) as string | null,
    rfpNo:      (r.rfpNo     ?? null) as string | null,
    subNo:      (r.subNo     ?? null) as string | null,
    name:       r.name as string,
    subName:    (r.subName   ?? null) as string | null,
    detail:     (r.detail    ?? null) as string | null,
    acceptance: r.acceptance as string,
    output:     (r.output    ?? null) as string | null,
    updatedBy:  (r.updatedBy ?? null) as string | null,
    createdAt:  r.createdAt as string,
    updatedAt:  r.updatedAt as string,
  }));

  return (
    <ReqDefPageClient
      initialItems={mapped}
      projectId={id}
      projectName={project.name}
    />
  );
}
