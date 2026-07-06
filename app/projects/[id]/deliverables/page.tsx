import { prisma } from "@/lib/db";
import { db } from "@/lib/sqlite";
import { notFound } from "next/navigation";
import { DeliverablePageClient } from "@/components/deliverables/DeliverablePageClient";

export const dynamic = "force-dynamic";

export default async function DeliverablesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) notFound();

  const rows = db.prepare(
    `SELECT * FROM Deliverable WHERE projectId = ? ORDER BY sortOrder ASC`
  ).all(id) as Record<string, unknown>[];

  const items = rows.map((r) => ({
    id:           r.id           as string,
    projectId:    r.projectId    as string,
    sortOrder:    r.sortOrder    as number,
    name:         r.name         as string,
    description:  (r.description  ?? null) as string | null,
    templateFile: (r.templateFile ?? null) as string | null,
    outputFile:   (r.outputFile   ?? null) as string | null,
    outputLink:   (r.outputLink   ?? null) as string | null,
    createdAt:    r.createdAt    as string,
    updatedAt:    r.updatedAt    as string,
  }));

  return (
    <DeliverablePageClient
      initialItems={items}
      projectId={id}
      projectName={project.name}
    />
  );
}
