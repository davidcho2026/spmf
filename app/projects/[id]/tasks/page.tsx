import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { TaskPageClient } from "@/components/tasks/TaskPageClient";

export default async function TasksPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) notFound();

  const tasks = await prisma.task.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "asc" },
  });

  return (
    <TaskPageClient
      initialTasks={tasks}
      projectId={id}
      projectName={project.name}
    />
  );
}
