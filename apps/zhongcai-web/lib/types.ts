/** Excel 配置的数据模型（由 lib/excel.ts 从「产品库配置.xlsx」解析而来）。
 *  定位：产业采购选品库——面向企业采购方找品、比价、询价。 */

export interface SiteConfig {
  siteName: string;
  pageTitle: string;
  pageSubtitle: string;
  periods: string[];
  pageSize: number;
  guestTip: string;
  dataNote: string;
  copyright: string;
  icp: string;
}

export interface NavLink {
  text: string;
  href: string;
}

export interface QuickEntry {
  title: string;
  desc: string;
}

export interface Category {
  name: string;
}

/** 筛选类型：price 价格区间、moq 起订量区间、tag 文本标签（纯 UI）、none 纯展示 */
export type FilterType = "price" | "moq" | "tag" | "none";

export interface FilterGroup {
  name: string;
  type: FilterType;
  options: string[];
}

/** 精选产品卡片（单价区间 + 起订量 + 询盘热度）。 */
export interface FeaturedProduct {
  name: string;
  image: string;
  category: string;
  tag: string;
  priceRange: string; // 展示文本，如 "¥7,300~7,800 / 吨"
  moq: string; // 起订量展示文本，如 "10 吨"
  inquiries: number; // 采购热度
  desc: string;
  /** 主要产品 SKU：绑定同名 SPU 的首选供应商报价（卡片展示供应商主推规格）。 */
  sku?: SupplierQuote | null;
}

export interface TableColumn {
  key: string;
  label: string;
  width: number;
  align: "left" | "center" | "right";
  numeric: boolean;
}

/** 供应商报价行（SKU 级：同一 SPU 下各家供应商的具体供应信息）。 */
export interface SupplierQuote {
  supplier: string; // 供应商名称
  brand: string; // 品牌（厂家产品系列）
  model: string; // 型号（厂家具体型号，可被 SPU 规格型号筛选）
  image: string; // 规格产品首图
  price: number; // 单价（元）
  unit: string; // 单位：吨/件/台/米/套…
  moq: number; // 起订量
  leadTime: string; // 交期
  cert: string; // 认证资质
  region: string; // 发货地
  capacity: string; // 供应能力
  sales: number; // 成交/销量（0 或空表示暂无成交数据）
  docUrl: string; // 报价单/检测报告等资料链接
}

/** 参考价计算方式：起步期（无成交）用中位数；成长期（有成交）用销量加权平均。 */
export type PriceMode = "median" | "weighted";

/** 采购商品 SPU 行。主表展示 SPU 汇总；参考价为算法计算结果；起订量/交期取首选供应商。 */
export interface ProductRow {
  name: string; // SPU 产品名称
  image: string;
  category: string;
  tag: string;
  spec: string; // 行业标准规格（国标/牌号）
  unit: string; // SPU 常用单位
  inquiries: number; // 采购热度
  materialUrl: string; // SPU 规格书/产品文档等资料链接
  trend: number[]; // 30 天采购趋势（sparkline）
  suppliers: SupplierQuote[]; // 供应商报价明细（按排序升序）
  // —— 主表展示与筛选聚合 ——
  unitPrice: number; // 参考价（算法计算：中位数 / 销量加权平均）
  priceMode: PriceMode; // 本次参考价采用的计算方式
  moq: number;
  leadTime: string;
}

export interface ExcelData {
  config: SiteConfig;
  nav: NavLink[];
  entries: QuickEntry[];
  categories: Category[];
  filters: FilterGroup[];
  featured: FeaturedProduct[];
  columns: TableColumn[];
  products: ProductRow[];
}

/* ------------------------------------------------------------------ */
/* 全站数据模型（由 lib/site-data.ts 从「众采配置.xlsx」解析而来）。     */
/* 金额一律以「分」（cents）整数存储，展示层才格式化（见军规 8.1.5）。   */
/* ------------------------------------------------------------------ */

/** 联采计划（前台计划卡片 + 后台计划管理共用）。 */
export interface Plan {
  id: string;
  title: string;
  subtitle: string;
  image: string; // 渐变占位串 / 图片 URL
  raisedCents: number;
  goalCents: number;
  unitPriceCents: number;
  minQty: number; // 最低联采数量（件）
  backers: number;
  daysLeft: number;
  category: string;
  status: "募集中" | "已达标" | "已截止" | "生产中";
  initiator: string;
  supplierName: string;
  supplierContact: string;
  supplierPhone: string;
  supplierVerified: boolean;
}

/** 个人订单（个人中心：我的项目 / 订单记录）。 */
export interface PersonalOrder {
  id: string;
  title: string;
  qty: number;
  delivery: string;
  amountCents: number;
  status: "已付款" | "退款中" | "已退款";
  source: "发起" | "加入";
}

/** 后台订单（订单管理页）。 */
export interface AdminOrder {
  id: string;
  plan: string;
  user: string;
  qty: number;
  delivery: string;
  amountCents: number;
  status: "已付款" | "已退款" | "退款中";
}

/** 合同（后台合同管理页）。 */
export interface Contract {
  id: string;
  plan: string;
  supplier: string;
  priceCents: number;
  status: "待发送" | "待签字" | "已生效" | "已拒绝" | "已过期";
}

/** 合同明细（前台合同详情页，按合同编号匹配）。 */
export interface ContractDetail {
  contractId: string;
  status: string;
  productName: string;
  productSpec: string;
  targetQty: string;
  unitPriceCents: number;
  terms: string;
}

/** 后台用户（用户管理页）。 */
export interface AdminUser {
  id: string;
  phone: string;
  role: "发起人" | "参与用户";
  joinedAt: string;
  orderCount: number;
  status: "正常" | "已封禁";
}

/** 仪表盘统计卡片。up：up 上涨 / down 下降 / none 中性。 */
export interface StatCard {
  label: string;
  value: number;
  trend: string;
  up: "up" | "down" | "none";
}

/** 仪表盘待办事项。 */
export interface TodoItem {
  id: string;
  type: string;
  dot: string; // tailwind 圆点颜色类
  desc: string;
  time: string;
}

/** 全站数据（众采配置.xlsx 的全部解析结果）。 */
export interface SiteData {
  profile: { phone: string; daysJoined: number };
  plans: Plan[];
  personalOrders: PersonalOrder[];
  adminOrders: AdminOrder[];
  contracts: Contract[];
  contractDetails: ContractDetail[];
  users: AdminUser[];
  stats: StatCard[];
  trendBars: number[];
  todos: TodoItem[];
}
