import { AppShell } from "components/layout/app-shell";
import { ProjectDetailProvider } from "components/project/project-detail-context";
import { ReactNode } from "react";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell>
      <ProjectDetailProvider>{children}</ProjectDetailProvider>
    </AppShell>
  );
}
