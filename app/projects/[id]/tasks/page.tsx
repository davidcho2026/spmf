import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { TaskPageClient } from "@/components/tasks/TaskPageClient";

export default async function TasksPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) notFound();

  const [tasks, wbsItems] = await Promise.all([
    prisma.task.findMany({ where: { projectId: id }, orderBy: { createdAt: "asc" } }),
    prisma.wBSItem.findMany({ where: { projectId: id }, select: { startDate: true, endDate: true } }),
  ]);

  const wbsDates = wbsItems.flatMap((w: { startDate: Date | null; endDate: Date | null }) => [w.startDate, w.endDate]).filter(Boolean) as Date[];
  const wbsStartDate = wbsDates.length ? new Date(Math.min(...wbsDates.map((d) => d.getTime()))).toISOString() : null;
  const wbsEndDate   = wbsDates.length ? new Date(Math.max(...wbsDates.map((d) => d.getTime()))).toISOString() : null;

  return (
    <TaskPageClient
      initialTasks={tasks}
      projectId={id}
      projectName={project.name}
      projectStartDate={wbsStartDate}
      projectEndDate={wbsEndDate}
    />
  );
}
