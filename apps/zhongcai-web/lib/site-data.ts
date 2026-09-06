import * as XLSX from "xlsx";
import {
  AdminOrder,
  AdminUser,
  Contract,
  ContractDetail,
  PersonalOrder,
  Plan,
  SiteData,
  StatCard,
  TodoItem,
} from "./types";

/** 全站数据源文件（与生成脚本 scripts/build-site-data.mjs 对应）。 */
export const SITE_DATA_URL = "/data/众采配置.xlsx";

const str = (v: unknown): string =>
  v === null || v === undefined ? "" : String(v).trim();

const num = (v: unknown): number => {
  const n = Number.parseFloat(String(v ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

const bool = (v: unknown): boolean => str(v) === "是" || str(v) === "true" || str(v) === "TRUE";

/** sheet 首行作为表头，返回 {表头: 列下标} 映射。 */
function headerMap(wb: XLSX.WorkBook, name: string): Map<string, number> {
  const ws = wb.Sheets[name];
  if (!ws) return new Map();
  const head = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" })[0] as unknown[];
  const map = new Map<string, number>();
  (head ?? []).forEach((h, i) => {
    const key = str(h);
    if (key) map.set(key, i);
  });
  return map;
}

/** 读取 sheet 的数据行（跳过表头）。 */
function sheetRows(wb: XLSX.WorkBook, name: string): unknown[][] {
  const ws = wb.Sheets[name];
  if (!ws) return [];
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" }) as unknown[][];
  return rows.slice(1);
}

/**
 * 加载并解析全站配置（众采配置.xlsx）。
 * 数据层唯一收敛点：接入后端时把本函数内部换成 API 调用即可，页面零改动（军规 8.1.4）。
 */
export async function loadSiteData(): Promise<SiteData> {
  const res = await fetch(SITE_DATA_URL, { cache: "no-store" });
  if (!res.ok) throw new Error(`加载全站配置失败：${res.status}`);
  const buf = await res.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });

  /* ---------- 配置（键/值） ---------- */
  const profile = { phone: "", daysJoined: 0 };
  {
    const head = headerMap(wb, "配置");
    const colOf = (h: string): number => head.get(h) ?? -1;
    for (const row of sheetRows(wb, "配置")) {
      const key = str(row[colOf("键")]);
      const value = row[colOf("值")];
      if (key === "用户手机号") profile.phone = str(value);
      else if (key === "加入平台天数") profile.daysJoined = num(value);
    }
  }

  /* ---------- 计划 ---------- */
  const plans: Plan[] = [];
  {
    const head = headerMap(wb, "计划");
    const colOf = (h: string): number => head.get(h) ?? -1;
    if (head.has("id")) {
      for (const row of sheetRows(wb, "计划")) {
        const id = str(row[colOf("id")]);
        if (!id) continue;
        plans.push({
          id,
          title: str(row[colOf("title")]),
          subtitle: str(row[colOf("subtitle")]),
          image: str(row[colOf("image")]),
          raisedCents: num(row[colOf("raisedCents")]),
          goalCents: num(row[colOf("goalCents")]),
          unitPriceCents: num(row[colOf("unitPriceCents")]),
          minQty: num(row[colOf("minQty")]),
          backers: num(row[colOf("backers")]),
          daysLeft: num(row[colOf("daysLeft")]),
          category: str(row[colOf("category")]),
          status: str(row[colOf("status")]) as Plan["status"],
          initiator: str(row[colOf("initiator")]),
          supplierName: str(row[colOf("supplierName")]),
          supplierContact: str(row[colOf("supplierContact")]),
          supplierPhone: str(row[colOf("supplierPhone")]),
          supplierVerified: bool(row[colOf("supplierVerified")]),
        });
      }
    }
  }

  /* ---------- 个人订单 ---------- */
  const personalOrders: PersonalOrder[] = [];
  {
    const head = headerMap(wb, "个人订单");
    const colOf = (h: string): number => head.get(h) ?? -1;
    if (head.has("id")) {
      for (const row of sheetRows(wb, "个人订单")) {
        const id = str(row[colOf("id")]);
        if (!id) continue;
        personalOrders.push({
          id,
          title: str(row[colOf("title")]),
          qty: num(row[colOf("qty")]),
          delivery: str(row[colOf("delivery")]),
          amountCents: num(row[colOf("amountCents")]),
          status: str(row[colOf("status")]) as PersonalOrder["status"],
          source: str(row[colOf("source")]) as PersonalOrder["source"],
        });
      }
    }
  }

  /* ---------- 后台订单 ---------- */
  const adminOrders: AdminOrder[] = [];
  {
    const head = headerMap(wb, "后台订单");
    const colOf = (h: string): number => head.get(h) ?? -1;
    if (head.has("id")) {
      for (const row of sheetRows(wb, "后台订单")) {
        const id = str(row[colOf("id")]);
        if (!id) continue;
        adminOrders.push({
          id,
          plan: str(row[colOf("plan")]),
          user: str(row[colOf("user")]),
          qty: num(row[colOf("qty")]),
          delivery: str(row[colOf("delivery")]),
          amountCents: num(row[colOf("amountCents")]),
          status: str(row[colOf("status")]) as AdminOrder["status"],
        });
      }
    }
  }

  /* ---------- 合同 ---------- */
  const contracts: Contract[] = [];
  {
    const head = headerMap(wb, "合同");
    const colOf = (h: string): number => head.get(h) ?? -1;
    if (head.has("id")) {
      for (const row of sheetRows(wb, "合同")) {
        const id = str(row[colOf("id")]);
        if (!id) continue;
        contracts.push({
          id,
          plan: str(row[colOf("plan")]),
          supplier: str(row[colOf("supplier")]),
          priceCents: num(row[colOf("priceCents")]),
          status: str(row[colOf("status")]) as Contract["status"],
        });
      }
    }
  }

  /* ---------- 合同明细 ---------- */
  const contractDetails: ContractDetail[] = [];
  {
    const head = headerMap(wb, "合同明细");
    const colOf = (h: string): number => head.get(h) ?? -1;
    if (head.has("contractId")) {
      for (const row of sheetRows(wb, "合同明细")) {
        const contractId = str(row[colOf("contractId")]);
        if (!contractId) continue;
        contractDetails.push({
          contractId,
          status: str(row[colOf("status")]),
          productName: str(row[colOf("productName")]),
          productSpec: str(row[colOf("productSpec")]),
          targetQty: str(row[colOf("targetQty")]),
          unitPriceCents: num(row[colOf("unitPriceCents")]),
          terms: str(row[colOf("terms")]),
        });
      }
    }
  }

  /* ---------- 用户 ---------- */
  const users: AdminUser[] = [];
  {
    const head = headerMap(wb, "用户");
    const colOf = (h: string): number => head.get(h) ?? -1;
    if (head.has("id")) {
      for (const row of sheetRows(wb, "用户")) {
        const id = str(row[colOf("id")]);
        if (!id) continue;
        users.push({
          id,
          phone: str(row[colOf("phone")]),
          role: str(row[colOf("role")]) as AdminUser["role"],
          joinedAt: str(row[colOf("joinedAt")]),
          orderCount: num(row[colOf("orderCount")]),
          status: str(row[colOf("status")]) as AdminUser["status"],
        });
      }
    }
  }

  /* ---------- 统计卡片 ---------- */
  const stats: StatCard[] = [];
  {
    const head = headerMap(wb, "统计");
    const colOf = (h: string): number => head.get(h) ?? -1;
    if (head.has("label")) {
      for (const row of sheetRows(wb, "统计")) {
        const label = str(row[colOf("label")]);
        if (!label) continue;
        stats.push({
          label,
          value: num(row[colOf("value")]),
          trend: str(row[colOf("trend")]),
          up: (str(row[colOf("up")]) || "none") as StatCard["up"],
        });
      }
    }
  }

  /* ---------- 趋势（单列数值） ---------- */
  const trendBars: number[] = [];
  {
    const head = headerMap(wb, "趋势");
    const colOf = (h: string): number => head.get(h) ?? -1;
    if (head.has("value")) {
      for (const row of sheetRows(wb, "趋势")) {
        const v = num(row[colOf("value")]);
        if (v > 0) trendBars.push(v);
      }
    }
  }

  /* ---------- 待办 ---------- */
  const todos: TodoItem[] = [];
  {
    const head = headerMap(wb, "待办");
    const colOf = (h: string): number => head.get(h) ?? -1;
    if (head.has("id")) {
      for (const row of sheetRows(wb, "待办")) {
        const id = str(row[colOf("id")]);
        if (!id) continue;
        todos.push({
          id,
          type: str(row[colOf("type")]),
          dot: str(row[colOf("dot")]),
          desc: str(row[colOf("desc")]),
          time: str(row[colOf("time")]),
        });
      }
    }
  }

  return { profile, plans, personalOrders, adminOrders, contracts, contractDetails, users, stats, trendBars, todos };
}
