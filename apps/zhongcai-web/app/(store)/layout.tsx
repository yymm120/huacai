import { AppShell } from "components/layout/app-shell";
import { ReactNode } from "react";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
