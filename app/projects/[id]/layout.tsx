import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { TopNav } from "@/components/layout/TopNav";

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) notFound();

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#f6f7f9" }}>
      <TopNav projectName={project.name} projectId={id} />
      <main className="flex-1">{children}</main>
    </div>
  );
}
