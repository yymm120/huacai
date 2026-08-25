"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { ReactNode } from "react";

export type SidebarPosition = "left" | "right";

interface SidebarContextValue {
  visible: boolean;
  position: SidebarPosition;
  toggleVisible: () => void;
  setVisible: (v: boolean) => void;
  switchPosition: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

const STORAGE_KEY = "zhongcai-sidebar";

/** 全局侧边栏状态：显隐 + 左右位置，持久化到 localStorage。 */
export function SidebarProvider({ children }: { children: ReactNode }) {
  const [visible, setVisibleState] = useState(true);
  const [position, setPosition] = useState<SidebarPosition>("left");

  // 首次挂载时读取持久化设置
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as {
          visible?: boolean;
          position?: SidebarPosition;
        };
        if (typeof saved.visible === "boolean") setVisibleState(saved.visible);
        if (saved.position === "left" || saved.position === "right") {
          setPosition(saved.position);
        }
      }
    } catch {
      /* 忽略损坏数据 */
    }
  }, []);

  // 变更时持久化
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ visible, position }),
      );
    } catch {
      /* 忽略 */
    }
  }, [visible, position]);

  const setVisible = useCallback((v: boolean) => setVisibleState(v), []);
  const toggleVisible = useCallback(() => setVisibleState((v) => !v), []);
  const switchPosition = useCallback(
    () => setPosition((p) => (p === "left" ? "right" : "left")),
    [],
  );

  return (
    <SidebarContext.Provider
      value={{ visible, position, toggleVisible, setVisible, switchPosition }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useSidebar 必须在 SidebarProvider 内使用");
  }
  return ctx;
}
