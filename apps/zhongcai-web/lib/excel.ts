import * as XLSX from "xlsx";
import {
  Category,
  ExcelData,
  FeaturedProduct,
  FilterGroup,
  FilterType,
  NavLink,
  ProductRow,
  QuickEntry,
  SiteConfig,
  SupplierQuote,
  TableColumn,
} from "./types";

export const DATA_URL = "/data/产品库配置.xlsx";

const FILTER_TYPE_MAP: Record<string, FilterType> = {
  price: "price",
  moq: "moq",
  价格: "price",
  起订量: "moq",
};

const str = (v: unknown): string =>
  v === null || v === undefined ? "" : String(v).trim();

const num = (v: unknown): number => {
  const n = Number.parseFloat(String(v ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

/** 从「30天趋势」文本解析出数值序列用于迷你趋势图。 */
function parseTrend(v: unknown): number[] {
  return str(v)
    .split(/[,，;；\s]+/)
    .map((s) => Number.parseFloat(s))
    .filter((n) => Number.isFinite(n));
}

/**
 * SPU 参考价算法（主表展示）：
 * - 成长期（有成交数据，任一供应商销量 > 0）：销量加权平均价；
 * - 起步期（无成交数据）：中位数价格法，屏蔽供应商乱填高价干扰。
 */
function calcReferencePrice(
  suppliers: SupplierQuote[],
): { price: number; mode: "median" | "weighted" } {
  if (suppliers.some((s) => s.sales > 0)) {
    const totalSales = suppliers.reduce((sum, s) => sum + s.sales, 0);
    const weighted =
      suppliers.reduce((sum, s) => sum + s.price * s.sales, 0) / totalSales;
    return { price: Math.round(weighted), mode: "weighted" };
  }
  const prices = suppliers
    .map((s) => s.price)
    .filter((n) => n > 0)
    .sort((a, b) => a - b);
  const mid = Math.floor(prices.length / 2);
  const median =
    prices.length % 2
      ? (prices[mid] ?? 0)
      : prices.length > 0
        ? ((prices[mid - 1] ?? 0) + (prices[mid] ?? 0)) / 2
        : 0;
  return { price: Math.round(median), mode: "median" };
}

function sheetToRows(wb: XLSX.WorkBook, name: string): unknown[][] {
  const ws = wb.Sheets[name];
  if (!ws) return [];
  return XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" }) as unknown[][];
}

/** 解析单个单元格；读入 sheet 首行作为表头。 */
function headerIndex(rows: unknown[][], header: string): number {
  const head = rows[0] ?? [];
  return head.findIndex((h) => str(h) === header);
}

/** 加载并解析 Excel 配置；数据层收敛在此，后续可整体替换为后端接口。 */
export async function loadExcelData(): Promise<ExcelData> {
  const res = await fetch(DATA_URL, { cache: "no-store" });
  if (!res.ok) throw new Error(`加载配置失败：${res.status}`);
  const buf = await res.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });

  /* ---------- 配置（键/值） ---------- */
  const cfgRows = sheetToRows(wb, "配置");
  const kv = new Map<string, string>();
  for (const row of cfgRows.slice(1)) {
    const k = str(row[0]);
    if (k) kv.set(k, str(row[1]));
  }
  const config: SiteConfig = {
    siteName: kv.get("站点名称") || "蝉妈妈",
    pageTitle: kv.get("页面标题") || "商品库",
    pageSubtitle: kv.get("页面说明") || "",
    periods: (kv.get("表格周期选项") || "昨天,7天,30天")
      .split(/[,，]/)
      .map((s) => s.trim())
      .filter(Boolean),
    pageSize: Math.max(1, num(kv.get("每页条数")) || 10),
    guestTip: kv.get("游客提示") || "",
    dataNote: kv.get("数据来源说明") || "",
    copyright: kv.get("页脚版权") || "",
    icp: kv.get("备案信息") || "",
  };

  /* ---------- 导航 ---------- */
  const nav: NavLink[] = [];
  {
    const rows = sheetToRows(wb, "导航");
    const iText = headerIndex(rows, "文本");
    const iHref = headerIndex(rows, "链接");
    if (iText >= 0) {
      for (const row of rows.slice(1)) {
        const text = str(row[iText]);
        if (text) nav.push({ text, href: str(row[iHref]) || "/" });
      }
    }
  }

  /* ---------- 快捷入口 ---------- */
  const entries: QuickEntry[] = [];
  {
    const rows = sheetToRows(wb, "快捷入口");
    const iTitle = headerIndex(rows, "标题");
    const iDesc = headerIndex(rows, "描述");
    if (iTitle >= 0) {
      for (const row of rows.slice(1)) {
        const title = str(row[iTitle]);
        if (title) entries.push({ title, desc: str(row[iDesc]) });
      }
    }
  }

  /* ---------- 行业领域 ---------- */
  const categories: Category[] = [];
  {
    const rows = sheetToRows(wb, "行业领域");
    const iName = headerIndex(rows, "领域");
    if (iName >= 0) {
      for (const row of rows.slice(1)) {
        const name = str(row[iName]);
        if (name) categories.push({ name });
      }
    }
  }

  /* ---------- 筛选条件（分组/选项/类型） ---------- */
  const filters: FilterGroup[] = [];
  {
    const rows = sheetToRows(wb, "筛选条件");
    const iGroup = headerIndex(rows, "分组");
    const iOpt = headerIndex(rows, "选项");
    const iType = headerIndex(rows, "类型");
    if (iGroup >= 0 && iOpt >= 0) {
      const order = new Map<string, number>();
      for (const row of rows.slice(1)) {
        const group = str(row[iGroup]);
        const opt = str(row[iOpt]);
        if (!group || !opt) continue;
        let g = filters.find((f) => f.name === group);
        if (!g) {
          g = {
            name: group,
            type: (FILTER_TYPE_MAP[str(row[iType])] as FilterType) || "tag",
            options: [],
          };
          filters.push(g);
        }
        g.options.push(opt);
        order.set(group, (order.get(group) ?? 0) + 1);
      }
    }
  }

  /* ---------- 精选产品 ---------- */
  const featured: FeaturedProduct[] = [];
  {
    const rows = sheetToRows(wb, "精选产品");
    const idx = (h: string) => headerIndex(rows, h);
    const iName = idx("名称");
    const iImg = idx("图片");
    const iCat = idx("所属领域");
    const iTag = idx("标签");
    const iPrice = idx("单价区间");
    const iMoq = idx("起订量");
    const iInf = idx("采购热度");
    const iDesc = idx("描述");
    if (iName >= 0) {
      for (const row of rows.slice(1)) {
        const name = str(row[iName]);
        if (!name) continue;
        featured.push({
          name,
          image: iImg >= 0 ? str(row[iImg]) : "",
          category: iCat >= 0 ? str(row[iCat]) : "",
          tag: iTag >= 0 ? str(row[iTag]) : "",
          priceRange: iPrice >= 0 ? str(row[iPrice]) : "",
          moq: iMoq >= 0 ? str(row[iMoq]) : "",
          inquiries: iInf >= 0 ? num(row[iInf]) : 0,
          desc: iDesc >= 0 ? str(row[iDesc]) : "",
        });
      }
    }
  }

  /* ---------- 表头配置 ---------- */
  const columns: TableColumn[] = [];
  {
    const rows = sheetToRows(wb, "表头配置");
    const iKey = headerIndex(rows, "字段key");
    const iLabel = headerIndex(rows, "表头");
    const iWidth = headerIndex(rows, "宽度");
    const iAlign = headerIndex(rows, "对齐");
    const iType = headerIndex(rows, "类型");
    const iOrder = headerIndex(rows, "排序");
    if (iKey >= 0 && iLabel >= 0) {
      for (const row of rows.slice(1)) {
        const key = str(row[iKey]);
        const label = str(row[iLabel]);
        if (!key || !label) continue;
        columns.push({
          key,
          label,
          width: iWidth >= 0 ? num(row[iWidth]) || 100 : 100,
          align: str(row[iAlign]) === "center" ? "center" : str(row[iAlign]) === "right" ? "right" : "left",
          numeric: str(row[iType]) === "number" || str(row[iType]) === "趋势",
        });
      }
      // 按排序列排序
      if (iOrder >= 0) {
        const sorted = columns
          .map((c, i) => ({ c, order: num(rows[i + 1]?.[iOrder]) }))
          .sort((a, b) => a.order - b.order)
          .map((x) => x.c);
        columns.length = 0;
        columns.push(...sorted);
      }
    }
  }

  /* ---------- 供应商报价（SKU 级明细） ---------- */
  const quotesBySku: Map<string, SupplierQuote[]> = new Map();
  {
    const rows = sheetToRows(wb, "供应商报价");
    const head = rows[0] ?? [];
    const colOf = (h: string) => head.findIndex((x) => str(x) === h);
    const iSku = colOf("SPU名称");
    if (iSku >= 0) {
      const iSupplier = colOf("供应商");
      const iBrand = colOf("品牌");
      const iModel = colOf("型号");
      const iImage = colOf("图片");
      const iPrice = colOf("单价");
      const iUnit = colOf("单位");
      const iMoq = colOf("起订量");
      const iLead = colOf("交期");
      const iCert = colOf("认证资质");
      const iRegion = colOf("发货地");
      const iCap = colOf("供应能力");
      const iDoc = colOf("资料");
      const iSales = colOf("销量");
      const iOrder = colOf("排序");
      const raw: { sku: string; q: SupplierQuote; order: number }[] = [];
      for (const row of rows.slice(1)) {
        const sku = str(row[iSku]);
        if (!sku) continue;
        raw.push({
          sku,
          order: iOrder >= 0 ? num(row[iOrder]) : raw.length,
          q: {
            supplier: str(row[iSupplier]),
            brand: str(row[iBrand]),
            model: iModel >= 0 ? str(row[iModel]) : "",
            image: iImage >= 0 ? str(row[iImage]) : "",
            price: iPrice >= 0 ? num(row[iPrice]) : 0,
            unit: str(row[iUnit]),
            moq: iMoq >= 0 ? num(row[iMoq]) : 0,
            leadTime: str(row[iLead]),
            cert: str(row[iCert]),
            region: str(row[iRegion]),
            capacity: str(row[iCap]),
            sales: iSales >= 0 ? num(row[iSales]) : 0,
            docUrl: str(row[iDoc]),
          },
        });
      }
      raw.sort((a, b) => a.order - b.order);
      for (const { sku, q } of raw) {
        const list = quotesBySku.get(sku) ?? [];
        list.push(q);
        quotesBySku.set(sku, list);
      }
    }
  }

  /* ---------- 商品数据（SPU 主表） ---------- */
  const products: ProductRow[] = [];
  {
    const rows = sheetToRows(wb, "商品数据");
    const head = rows[0] ?? [];
    const colOf = (h: string) => head.findIndex((x) => str(x) === h);
    const iName = colOf("商品名称");
    const iTrend = colOf("30天趋势");
    if (iName >= 0) {
      for (const row of rows.slice(1)) {
        const name = str(row[iName]);
        if (!name) continue;
        const suppliers = quotesBySku.get(name) ?? [];
        const lead = suppliers[0];
        // 参考价 = 算法计算（中位数 / 销量加权平均），而非简单取首选供应商报价
        const { price: unitPrice, mode: priceMode } =
          calcReferencePrice(suppliers);
        products.push({
          name,
          image: str(row[colOf("商品图片")]),
          category: str(row[colOf("所属领域")]),
          tag: str(row[colOf("标签")]),
          spec: str(row[colOf("规格型号")]),
          unit: str(row[colOf("单位")]),
          inquiries: num(row[colOf("采购热度")]),
          materialUrl: str(row[colOf("资料")]),
          trend: iTrend >= 0 ? parseTrend(row[iTrend]) : [],
          suppliers,
          unitPrice,
          priceMode,
          moq: lead?.moq ?? 0,
          leadTime: lead?.leadTime ?? "—",
        });
      }
    }
  }

  /* ---------- 精选产品绑定主要 SKU ---------- */
  // 精选卡片展示供应商主要产品：绑定同名 SPU 的首选（排序第一）供应商报价
  for (const f of featured) {
    const prod = products.find((p) => p.name === f.name);
    f.sku = prod?.suppliers[0] ?? null;
  }

  return { config, nav, entries, categories, filters, featured, columns, products };
}
