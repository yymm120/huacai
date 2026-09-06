"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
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
const DESKTOP_QUERY = "(min-width: 1024px)";

/**
 * 全局侧边栏状态：显隐 + 左右位置。
 * 桌面端（>=lg）跟随用户持久化偏好；移动端始终默认收起，仅作为抽屉临时展开。
 */
export function SidebarProvider({ children }: { children: ReactNode }) {
  const [visible, setVisibleState] = useState(true);
  const [position, setPosition] = useState<SidebarPosition>("left");
  const [isDesktop, setIsDesktop] = useState<boolean | null>(() =>
    typeof window === "undefined"
      ? null
      : window.matchMedia(DESKTOP_QUERY).matches,
  );
  /** 桌面端的显隐偏好（移动端抽屉的临时状态不覆盖它） */
  const savedVisibleRef = useRef(true);

  // 监听视口断点（lg = 1024px）
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // 首次挂载时读取持久化偏好
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as {
          visible?: boolean;
          position?: SidebarPosition;
        };
        if (typeof saved.visible === "boolean") savedVisibleRef.current = saved.visible;
        if (saved.position === "left" || saved.position === "right") {
          setPosition(saved.position);
        }
      }
    } catch {
      /* 忽略损坏数据 */
    }
  }, []);

  // 视口切换：桌面恢复偏好；进入移动端强制收起
  useEffect(() => {
    if (isDesktop === null) return;
    setVisibleState(isDesktop ? savedVisibleRef.current : false);
  }, [isDesktop]);

  // 变更时持久化（保存桌面端偏好，避免移动端收起覆盖桌面设置）
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ visible: savedVisibleRef.current, position }),
      );
    } catch {
      /* 忽略 */
    }
  }, [visible, position]);

  const setVisible = useCallback(
    (v: boolean) => {
      setVisibleState(v);
      if (isDesktop) savedVisibleRef.current = v;
    },
    [isDesktop],
  );
  const toggleVisible = useCallback(() => {
    setVisibleState((v) => {
      const next = !v;
      if (isDesktop) savedVisibleRef.current = next;
      return next;
    });
  }, [isDesktop]);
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
