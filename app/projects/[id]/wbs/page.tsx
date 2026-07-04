import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { WBSPageClient } from "@/components/wbs/WBSPageClient";

export const dynamic = "force-dynamic";

export default async function WBSPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) notFound();

  const items = await prisma.wBSItem.findMany({
    where: { projectId: id },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <WBSPageClient
      initialItems={items}
      projectId={id}
      projectName={project.name}
    />
  );
}
