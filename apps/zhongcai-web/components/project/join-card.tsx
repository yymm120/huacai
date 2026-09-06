"use client";

import { CheckIcon } from "@heroicons/react/24/outline";
import { ProjectCardProps } from "components/project/project-card";
import { cn, formatMoney, formatPercent } from "lib/utils";
import { useState } from "react";
import { toast } from "sonner";

const DELIVERY_OPTIONS = [
  { key: "direct", label: "直邮到家", desc: "募集结束后按收货地址发货" },
  { key: "consignment", label: "入仓代售", desc: "由华兔电商平台统一售卖发货" },
] as const;

type DeliveryKey = (typeof DELIVERY_OPTIONS)[number]["key"];

/** 计划详情加入卡片（数量步进 + 交付方式 + 乐观加入）。sticky=false 用于模态框内随内容滚动。 */
export function JoinCard({
  project,
  sticky = true,
}: {
  project: ProjectCardProps;
  sticky?: boolean;
}) {
  // 最低联采数量（件）即数量步进器的下限
  const minQty = project.minQty;
  const [qty, setQty] = useState(minQty);
  const [delivery, setDelivery] = useState<DeliveryKey>("direct");
  const [joined, setJoined] = useState(false);

  const canJoin = project.status === "募集中";
  const percent = formatPercent(project.raisedCents, project.goalCents);
  const total = project.unitPriceCents * qty;

  const join = () => {
    setJoined(true);
    toast.success("已加入计划", {
      description: `预计支付 ¥${formatMoney(total)}，募集达标后进入生产`,
    });
  };

  return (
    <div
      className={cn(
        "rounded-lg border border-neutral-200 bg-white p-6 shadow-sm",
        sticky && "sticky top-20",
      )}
    >
      {/* 募集进度 */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-neutral-400">
            已募集
          </p>
          <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">
            ¥{formatMoney(project.raisedCents)}
          </p>
        </div>
        <span className="gradient-bg rounded-full px-3 py-1 text-xs font-semibold text-white">
          {percent}%
        </span>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-neutral-100">
        <div
          className="gradient-bg h-full rounded-full transition-[width] duration-700 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="mt-3 flex justify-between text-xs text-neutral-500">
        <span>目标 ¥{formatMoney(project.goalCents)}</span>
        <span>{project.backers} 人支持</span>
        <span>剩余 {project.daysLeft} 天</span>
      </div>

      {/* 数量步进器 */}
      <div className="mt-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">购买数量</span>
          <span className="text-sm text-neutral-500">
            ¥{formatMoney(project.unitPriceCents)} / 件
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between rounded-full border border-neutral-200 p-1">
          <button
            onClick={() => setQty((v) => Math.max(minQty, v - 1))}
            disabled={qty <= minQty}
            aria-label="减少数量"
            className="flex h-9 w-9 items-center justify-center rounded-full text-lg text-neutral-500 transition-all hover:bg-neutral-100 hover:text-black active:scale-90 disabled:opacity-30 disabled:hover:bg-transparent"
          >
            −
          </button>
          <span className="min-w-10 text-center text-sm font-semibold tabular-nums">
            {qty}
          </span>
          <button
            onClick={() => setQty((v) => Math.min(99, v + 1))}
            aria-label="增加数量"
            className="flex h-9 w-9 items-center justify-center rounded-full text-lg text-neutral-500 transition-all hover:bg-neutral-100 hover:text-black active:scale-90"
          >
            +
          </button>
        </div>
        <p className="mt-2 text-xs text-neutral-400">
          最低联采 {minQty} 件
        </p>
      </div>

      {/* 交付方式 */}
      <div className="mt-5 space-y-2">
        <span className="text-sm font-medium">交付方式</span>
        {DELIVERY_OPTIONS.map((opt) => {
          const active = delivery === opt.key;
          return (
            <button
              key={opt.key}
              onClick={() => setDelivery(opt.key)}
              className={cn(
                "flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors",
                active
                  ? "border-violet-300 bg-violet-50/60"
                  : "border-neutral-200 hover:border-neutral-300",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded-full border-2 transition-colors",
                  active ? "border-violet-500 bg-violet-500" : "border-neutral-300",
                )}
              >
                {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </span>
              <span>
                <span className="block text-sm font-medium">{opt.label}</span>
                <span className="mt-0.5 block text-xs text-neutral-500">
                  {opt.desc}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* 合计 */}
      <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-4">
        <span className="text-sm text-neutral-500">
          预计支付（{delivery === "direct" ? "直邮" : "入仓代售"}）
        </span>
        <span className="text-xl font-bold tabular-nums">
          ¥{formatMoney(total)}
        </span>
      </div>

      {/* 加入按钮 */}
      <button
        onClick={join}
        disabled={!canJoin || joined}
        className={cn(
          "mt-5 w-full rounded-lg p-4 text-sm font-medium transition-all active:scale-[0.98]",
          joined
            ? "bg-neutral-100 text-neutral-500"
            : canJoin
              ? "gradient-bg text-white hover:opacity-90"
              : "cursor-not-allowed bg-neutral-200 text-neutral-400",
        )}
      >
        {joined ? (
          <span className="flex items-center justify-center gap-2">
            <CheckIcon className="h-4 w-4" /> 已加入计划
          </span>
        ) : canJoin ? (
          "立即加入"
        ) : (
          "募集已结束"
        )}
      </button>
      {canJoin && !joined && (
        <p className="mt-3 text-center text-xs text-neutral-400">
          未达标将全额退款（T+3 原路退回）
        </p>
      )}
    </div>
  );
}
