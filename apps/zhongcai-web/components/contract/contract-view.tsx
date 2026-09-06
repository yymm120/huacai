"use client";

import { ContractActions } from "components/contract/contract-actions";
import { ContractSkeleton } from "components/skeletons";
import { useSiteData } from "lib/use-site-data";
import { formatMoney } from "lib/utils";

/** 合同详情（数据驱动）：状态与正文由 众采配置.xlsx「合同明细」按合同编号匹配。 */
export function ContractView({ id }: { id: string }) {
  const data = useSiteData();

  if (!data) return <ContractSkeleton />;

  const detail = data.contractDetails.find((c) => c.contractId === id);
  const status = detail?.status ?? "待签字";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* 状态横幅 */}
      <div className="flex items-center gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
        <span className="flex h-2 w-2 flex-none rounded-full bg-amber-500" />
        合同状态：{status}（价格锁定前）
      </div>

      {/* 合同正文（A4 风格） */}
      <div className="mt-6 rounded-lg border border-neutral-200 bg-white p-8 shadow-sm sm:p-10">
        <h1 className="text-center text-xl font-bold tracking-tight">
          计划采购合同
        </h1>
        <p className="mt-1 text-center text-sm text-neutral-400">
          合同编号：{id}
        </p>
        <div className="mt-8 space-y-4 border-t border-neutral-100 pt-8 text-sm leading-7 text-neutral-700">
          {(
            [
              ["产品名称", detail?.productName ?? "（待补充）"],
              ["产品规格", detail?.productSpec ?? "（待补充）"],
              ["目标数量", detail?.targetQty ?? "（待补充）"],
              [
                "锁定单价",
                detail
                  ? `¥${formatMoney(detail.unitPriceCents)} / 件`
                  : "（待补充）",
              ],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="flex gap-4">
              <span className="w-24 flex-none text-neutral-400">{label}</span>
              <span className="font-medium">{value}</span>
            </div>
          ))}
          <div className="flex gap-4">
            <span className="w-24 flex-none text-neutral-400">合同条款</span>
            <p className="leading-7 text-neutral-600">
              {detail?.terms ??
                "供应商同意按锁定单价供货，签字后价格锁定；募集达到目标金额后进入生产期。"}
            </p>
          </div>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-8 text-sm">
          <div>
            <p className="text-neutral-400">发起人（甲方）</p>
            <p className="mt-10">签字：__________</p>
          </div>
          <div>
            <p className="text-neutral-400">供应商（乙方）</p>
            <p className="mt-10">签字：__________</p>
          </div>
        </div>
      </div>

      <ContractActions id={id} />
    </div>
  );
}
