import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function Home() {
  const project = await prisma.project.findFirst({ orderBy: { createdAt: "asc" } });
  if (project) redirect(`/projects/${project.id}/tasks`);
  return (
    <div className="flex items-center justify-center min-h-screen text-gray-500">
      프로젝트를 생성해 주세요.
    </div>
  );
}
