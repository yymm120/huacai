import { OrderTabs } from "components/me/order-tabs";
import { fetchOrders } from "lib/api";

export const metadata = {
  title: "个人中心",
};

export default async function MePage() {
  const orders = await fetchOrders();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-neutral-200 bg-white text-lg font-medium">
          我
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">个人中心</h1>
          <p className="mt-0.5 text-sm text-neutral-500">
            138****0001 · 加入平台 45 天
          </p>
        </div>
      </div>

      <div className="mt-8">
        <OrderTabs orders={orders} />
      </div>
    </div>
  );
}
