import { ProjectExplorer } from "components/project/project-explorer";
import { ExplorerSkeleton } from "components/skeletons";
import { fetchProjects } from "lib/api";
import { Suspense } from "react";

export const metadata = {
  title: "项目列表",
  description: "搜索、筛选并加入联采项目",
};

export default async function ProjectsPage() {
  const projects = await fetchProjects();
  return (
    <Suspense fallback={<ExplorerSkeleton />}>
      <ProjectExplorer projects={projects} />
    </Suspense>
  );
}
