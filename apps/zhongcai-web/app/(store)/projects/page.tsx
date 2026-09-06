import { ProjectExplorer } from "components/project/project-explorer";

export const metadata = {
  title: "项目列表",
  description: "搜索、筛选并加入联采项目",
};

export default function ProjectsPage() {
  return <ProjectExplorer />;
}
