"use client";

import { useEffect, useState } from "react";
import { loadSiteData } from "./site-data";
import { SiteData } from "./types";

const POLL_MS = 3000;

/**
 * 全站数据 hook：首屏加载 + 3s 轮询「众采配置.xlsx」。
 * 仅当内容真正变化时才 setData，避免产生新引用导致筛选/分页状态被重置（同产品库页）。
 * 返回 null 表示首屏加载中（渲染骨架屏）。
 */
export function useSiteData(): SiteData | null {
  const [data, setData] = useState<SiteData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadSiteData()
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "加载失败");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const d = await loadSiteData();
        setData((prev) => {
          if (prev && JSON.stringify(prev) === JSON.stringify(d)) return prev;
          setError(null);
          return d;
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : "加载失败");
      }
    }, POLL_MS);
    return () => clearInterval(t);
  }, []);

  if (error) {
    // 首屏失败时仍可显示错误，静默轮询重试；后续成功会覆盖。
    console.warn("[site-data]", error);
  }
  return data;
}
