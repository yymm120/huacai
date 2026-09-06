/**
 * 生成全站数据源 public/data/众采配置.xlsx
 *
 * 规则（见 DEVELOPMENT.md 8.1 数据驱动铁律）：
 * - 全站展示数据一律来自本文件生成的 Excel；页面/组件禁止硬编码业务数据。
 * - 金额一律用「分」（cents）整数存储，展示层才格式化。
 * - 修改本文件 → 运行 `node scripts/build-site-data.mjs` → 改 Excel 即生效（客户端 3s 轮询）。
 *
 * 用法：
 *   node scripts/build-site-data.mjs
 */
import * as XLSX from "xlsx";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "public", "data", "众采配置.xlsx");

/** ---------- 计划（前台首页/项目列表/详情模态框） ---------- */
const plans = [
  {
    id: "P-001",
    title: "桌面智能早餐机 联采计划",
    subtitle: "一键自动完成三明治与咖啡，办公室早餐新方式",
    image: "linear-gradient(135deg,#a78bfa,#7c3aed)",
    raisedCents: 650000,
    goalCents: 1000000,
    unitPriceCents: 19900,
    minQty: 1,
    backers: 128,
    daysLeft: 12,
    category: "数码家电",
    status: "募集中",
    initiator: "发起人A",
    supplierName: "苏州智造科技有限公司",
    supplierContact: "王建国",
    supplierPhone: "0512-8888-1234",
    supplierVerified: "是",
  },
  {
    id: "P-002",
    title: "天然乳胶枕 团购联采",
    subtitle: "泰国原产天然乳胶，改善颈椎睡眠质量",
    image: "linear-gradient(135deg,#fef3c7,#fde68a)",
    raisedCents: 320000,
    goalCents: 400000,
    unitPriceCents: 15900,
    minQty: 1,
    backers: 96,
    daysLeft: 5,
    category: "家居生活",
    status: "募集中",
    initiator: "发起人B",
    supplierName: "泰国乳胶寝具工厂",
    supplierContact: "李明",
    supplierPhone: "+66 2 123 4567",
    supplierVerified: "是",
  },
  {
    id: "P-003",
    title: "有机坚果礼盒 年货联采",
    subtitle: "每日坚果混合装，原产地直采无添加",
    image: "linear-gradient(135deg,#5eead4,#3b82f6)",
    raisedCents: 500000,
    goalCents: 500000,
    unitPriceCents: 12800,
    minQty: 2,
    backers: 210,
    daysLeft: 0,
    category: "食品生鲜",
    status: "已达标",
    initiator: "发起人B",
    supplierName: "新疆绿源食品厂",
    supplierContact: "陈芳",
    supplierPhone: "0991-555-7788",
    supplierVerified: "是",
  },
  {
    id: "P-004",
    title: "便携咖啡手冲壶 众筹",
    subtitle: "户外露营随手冲煮，控温精准",
    image: "linear-gradient(135deg,#67e8f9,#a78bfa)",
    raisedCents: 180000,
    goalCents: 300000,
    unitPriceCents: 12900,
    minQty: 1,
    backers: 45,
    daysLeft: 20,
    category: "数码家电",
    status: "募集中",
    initiator: "发起人C",
    supplierName: "深圳耐匠五金制品厂",
    supplierContact: "刘洋",
    supplierPhone: "0755-2222-8899",
    supplierVerified: "是",
  },
  {
    id: "P-005",
    title: "山茶油 家庭装联采",
    subtitle: "高山茶籽冷榨，健康食用油",
    image: "linear-gradient(135deg,#fed7aa,#fdba74)",
    raisedCents: 120000,
    goalCents: 200000,
    unitPriceCents: 12800,
    minQty: 1,
    backers: 30,
    daysLeft: 3,
    category: "食品生鲜",
    status: "已截止",
    initiator: "发起人C",
    supplierName: "安徽山茶油合作社",
    supplierContact: "赵峰",
    supplierPhone: "0564-331-2244",
    supplierVerified: "是",
  },
  {
    id: "P-006",
    title: "石墨烯发热坐垫 联采",
    subtitle: "冬季办公保暖，智能恒温",
    image: "linear-gradient(135deg,#a5b4fc,#c084fc)",
    raisedCents: 800000,
    goalCents: 800000,
    unitPriceCents: 8900,
    minQty: 2,
    backers: 320,
    daysLeft: 0,
    category: "家居生活",
    status: "生产中",
    initiator: "发起人D",
    supplierName: "浙江暖芯科技有限公司",
    supplierContact: "孙丽",
    supplierPhone: "0571-6666-0099",
    supplierVerified: "是",
  },
];

/** ---------- 个人订单（个人中心：我的项目/订单记录） ---------- */
const personalOrders = [
  { id: "P-101", title: "桌面智能早餐机 联采计划", qty: 1, delivery: "入仓代售", amountCents: 19900, status: "已付款", source: "发起" },
  { id: "P-102", title: "天然乳胶枕 团购联采", qty: 1, delivery: "直邮", amountCents: 15900, status: "已付款", source: "加入" },
  { id: "P-103", title: "有机坚果礼盒 年货联采", qty: 2, delivery: "直邮", amountCents: 25600, status: "已付款", source: "加入" },
  { id: "P-104", title: "便携咖啡手冲壶 众筹", qty: 1, delivery: "平台仓", amountCents: 12900, status: "退款中", source: "加入" },
  { id: "P-105", title: "山茶油 家庭装联采", qty: 3, delivery: "入仓代售", amountCents: 38400, status: "已退款", source: "发起" },
  { id: "P-106", title: "石墨烯发热坐垫 联采", qty: 1, delivery: "自选仓", amountCents: 8900, status: "已付款", source: "发起" },
];

/** ---------- 后台订单（订单管理页） ---------- */
const adminOrders = [
  { id: "O-001", plan: "桌面智能早餐机", user: "用户A", qty: 2, delivery: "直邮", amountCents: 39800, status: "已付款" },
  { id: "O-002", plan: "天然乳胶枕", user: "用户B", qty: 4, delivery: "入仓代售", amountCents: 63600, status: "已付款" },
  { id: "O-003", plan: "山茶油 家庭装", user: "用户C", qty: 1, delivery: "直邮", amountCents: 12800, status: "已退款" },
  { id: "O-004", plan: "山茶油 家庭装", user: "用户D", qty: 2, delivery: "直邮", amountCents: 25600, status: "退款中" },
];

/** ---------- 合同（后台合同管理页） ---------- */
const contracts = [
  { id: "C-001", plan: "桌面智能早餐机", supplier: "供应商A", priceCents: 19900, status: "已生效" },
  { id: "C-002", plan: "石墨烯发热坐垫", supplier: "供应商B", priceCents: 8900, status: "待签字" },
  { id: "C-003", plan: "便携咖啡手冲壶", supplier: "供应商C", priceCents: 12900, status: "待发送" },
  { id: "C-004", plan: "天然乳胶枕", supplier: "供应商D", priceCents: 15900, status: "已生效" },
  { id: "C-005", plan: "山茶油 家庭装", supplier: "供应商E", priceCents: 12800, status: "已过期" },
];

/** ---------- 合同明细（前台合同详情页，按合同编号匹配） ---------- */
const contractDetails = [
  {
    contractId: "C-002",
    status: "待签字",
    productName: "石墨烯发热坐垫",
    productSpec: "型号 GX-2（占位示例）",
    targetQty: "2000 件",
    unitPriceCents: 8900,
    terms: "供应商同意按上述锁定单价供货，签字后价格锁定；募集达到目标金额后进入生产期。",
  },
];

/** ---------- 用户（后台用户管理页） ---------- */
const users = [
  { id: "U-001", phone: "138****0001", role: "发起人", joinedAt: "2026-07-01", orderCount: 3, status: "正常" },
  { id: "U-002", phone: "139****0002", role: "参与用户", joinedAt: "2026-07-05", orderCount: 5, status: "正常" },
  { id: "U-003", phone: "137****0003", role: "参与用户", joinedAt: "2026-07-12", orderCount: 1, status: "正常" },
  { id: "U-004", phone: "136****0004", role: "发起人", joinedAt: "2026-07-18", orderCount: 0, status: "已封禁" },
];

/** ---------- 统计（后台仪表盘） ---------- */
const stats = [
  { label: "总计划数", value: 128, trend: "+12 本周", up: "up" },
  { label: "募集中", value: 36, trend: "进行中", up: "none" },
  { label: "已达标", value: 87, trend: "累计", up: "none" },
  { label: "待退款", value: 5, trend: "需处理", up: "down" },
];

const trendBars = [40, 65, 50, 80, 72, 90, 68, 85, 95, 78, 88, 100];

const todos = [
  { id: "T-1", type: "计划审核", dot: "bg-blue-600", desc: "「便携咖啡手冲壶 众筹」待审核", time: "10 分钟前" },
  { id: "T-2", type: "退款处理", dot: "bg-red-500", desc: "「山茶油 家庭装联采」募集失败，5 笔待退款", time: "1 小时前" },
  { id: "T-3", type: "合同跟踪", dot: "bg-amber-500", desc: "「石墨烯发热坐垫」合同待供应商签字", time: "3 小时前" },
];

/** ---------- 配置（键/值，个人中心等） ---------- */
const config = [
  ["键", "值"],
  ["用户手机号", "138****0001"],
  ["加入平台天数", 45],
];

function sheetFromJson(rows) {
  return XLSX.utils.json_to_sheet(rows, { defval: "" });
}

const wb = XLSX.utils.book_new();
wb.Props = {
  Title: "众采平台全站配置",
  Author: "zhongcai",
  CreatedDate: new Date(),
};

XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(config), "配置");
XLSX.utils.book_append_sheet(wb, sheetFromJson(plans), "计划");
XLSX.utils.book_append_sheet(wb, sheetFromJson(personalOrders), "个人订单");
XLSX.utils.book_append_sheet(wb, sheetFromJson(adminOrders), "后台订单");
XLSX.utils.book_append_sheet(wb, sheetFromJson(contracts), "合同");
XLSX.utils.book_append_sheet(wb, sheetFromJson(contractDetails), "合同明细");
XLSX.utils.book_append_sheet(wb, sheetFromJson(users), "用户");
XLSX.utils.book_append_sheet(wb, sheetFromJson(stats), "统计");
XLSX.utils.book_append_sheet(wb, sheetFromJson(trendBars.map((v) => ({ value: v }))), "趋势");
XLSX.utils.book_append_sheet(wb, sheetFromJson(todos), "待办");

mkdirSync(dirname(OUT), { recursive: true });
XLSX.writeFile(wb, OUT);
console.log(`已生成 ${OUT}（${wb.SheetNames.length} 个 sheet）`);
