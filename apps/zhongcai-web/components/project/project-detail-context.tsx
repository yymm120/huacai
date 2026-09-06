"use client";

import type { ProjectCardProps } from "components/project/project-card";
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { ProjectDetailModal } from "./project-detail-modal";

interface ProjectDetailContextValue {
  /** 打开项目详情模态框。 */
  openProject: (project: ProjectCardProps) => void;
}

const ProjectDetailContext = createContext<ProjectDetailContextValue | null>(
  null,
);

/**
 * 全局项目详情模态框：任意卡片点击后在此弹出详情（替代原详情页路由）。
 * 挂在 (store)/layout 下，首页/项目列表等所有前台页面共用。
 */
export function ProjectDetailProvider({ children }: { children: ReactNode }) {
  const [project, setProject] = useState<ProjectCardProps | null>(null);

  const openProject = useCallback((p: ProjectCardProps) => setProject(p), []);
  const closeProject = useCallback(() => setProject(null), []);

  return (
    <ProjectDetailContext.Provider value={{ openProject }}>
      {children}
      {project && (
        <ProjectDetailModal project={project} onClose={closeProject} />
      )}
    </ProjectDetailContext.Provider>
  );
}

export function useProjectDetail() {
  const ctx = useContext(ProjectDetailContext);
  if (!ctx) {
    throw new Error("useProjectDetail 必须在 ProjectDetailProvider 内使用");
  }
  return ctx;
}
