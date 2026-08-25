import { OrderItem } from "components/me/order-tabs";
import { ProjectCardProps } from "components/project/project-card";
import { mockProjects } from "lib/mock-projects";

/** 模拟网络延迟（毫秒）。接入真实 API 后删除本函数与 delay。 */
const MOCK_DELAY_MS = 500;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** 获取项目列表（模拟异步，触发骨架屏；接入真实 API 后改为 fetch）。 */
export async function fetchProjects(): Promise<ProjectCardProps[]> {
  await delay(MOCK_DELAY_MS);
  return mockProjects;
}

/** 获取单个项目（模拟异步）。 */
export async function fetchProject(
  id: string,
): Promise<ProjectCardProps | undefined> {
  await delay(MOCK_DELAY_MS);
  return mockProjects.find((p) => p.id === id);
}

/** 获取个人中心项目/订单列表（模拟异步）。 */
export async function fetchOrders(): Promise<OrderItem[]> {
  await delay(MOCK_DELAY_MS);
  return [
    {
      id: "P-101",
      title: "桌面智能早餐机 联采计划",
      qty: 1,
      delivery: "入仓代售",
      amount: "¥199.00",
      status: "已付款",
      source: "发起",
    },
    {
      id: "P-102",
      title: "天然乳胶枕 团购联采",
      qty: 1,
      delivery: "直邮",
      amount: "¥159.00",
      status: "已付款",
      source: "加入",
    },
    {
      id: "P-103",
      title: "有机坚果礼盒 年货联采",
      qty: 2,
      delivery: "直邮",
      amount: "¥256.00",
      status: "已付款",
      source: "加入",
    },
    {
      id: "P-104",
      title: "便携咖啡手冲壶 众筹",
      qty: 1,
      delivery: "平台仓",
      amount: "¥129.00",
      status: "退款中",
      source: "加入",
    },
    {
      id: "P-105",
      title: "山茶油 家庭装联采",
      qty: 3,
      delivery: "入仓代售",
      amount: "¥384.00",
      status: "已退款",
      source: "发起",
    },
    {
      id: "P-106",
      title: "石墨烯发热坐垫 联采",
      qty: 1,
      delivery: "自选仓",
      amount: "¥89.00",
      status: "已付款",
      source: "发起",
    },
  ];
}
