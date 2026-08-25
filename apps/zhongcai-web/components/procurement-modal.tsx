"use client";

import { XMarkIcon } from "@heroicons/react/24/outline";
import { SupplierQuote } from "lib/types";
import { useState } from "react";
import { toast } from "sonner";

const fmt = (n: number) => (Number.isFinite(n) ? n.toLocaleString("zh-CN") : "—");

const inputCls =
  "w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 transition-colors placeholder:text-neutral-400 focus:border-neutral-300";

const labelCls = "block text-xs font-medium text-neutral-500";

/** 采购方式选择 + 需求收集模态框（直接采购 / 联合采购两步表单）。 */
export function ProcurementModal({
  product,
  sku,
  onClose,
}: {
  product: string;
  sku: SupplierQuote;
  onClose: () => void;
}) {
  const [step, setStep] = useState<"choose" | "direct" | "joint">("choose");
  const [form, setForm] = useState({
    quantity: "",
    unit: sku.unit || "件",
    price: "",
    note: "",
    deadline: "",
    contact: "",
    phone: "",
  });

  const set =
    (k: keyof typeof form) =>
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (type: "direct" | "joint") => {
    if (!form.quantity && type === "direct") {
      toast.error("请填写采购数量");
      return;
    }
    if (!form.price) {
      toast.error("请填写期望价格");
      return;
    }
    toast.success(type === "direct" ? "采购需求已提交" : "联合采购已发起", {
      description: `${product} · ${sku.supplier}（接入后端后实现）`,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="animate-fadeUp relative w-full max-w-lg overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl">
        {/* 头部 */}
        <div className="flex items-start justify-between gap-3 border-b border-neutral-100 bg-neutral-50/70 px-5 py-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-neutral-800">
              发起采购 · {product}
            </p>
            <p className="mt-0.5 truncate text-xs text-neutral-500">
              {sku.supplier} · {sku.brand} {sku.model} · ¥{fmt(sku.price)} / {sku.unit}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="关闭"
            className="flex h-7 w-7 flex-none items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-black"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        {/* 第一步：选择采购方式 */}
        {step === "choose" && (
          <div className="px-5 py-5">
            <p className="text-sm text-neutral-600">
              请选择本次采购方式：
            </p>
            <div className="mt-4 grid gap-3">
              <button
                onClick={() => setStep("direct")}
                className="group flex items-center gap-4 rounded-xl border border-neutral-200 p-4 text-left transition-all hover:border-violet-300 hover:bg-violet-50/40"
              >
                <span className="gradient-bg flex h-10 w-10 flex-none items-center justify-center rounded-lg text-lg">
                  🛒
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-neutral-800">
                    直接采购
                  </span>
                  <span className="mt-0.5 block text-xs text-neutral-500">
                    单独采购所需数量，与供应商直接达成交易
                  </span>
                </span>
              </button>
              <button
                onClick={() => setStep("joint")}
                className="group flex items-center gap-4 rounded-xl border border-neutral-200 p-4 text-left transition-all hover:border-violet-300 hover:bg-violet-50/40"
              >
                <span className="gradient-bg flex h-10 w-10 flex-none items-center justify-center rounded-lg text-lg">
                  🤝
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-neutral-800">
                    联合采购
                  </span>
                  <span className="mt-0.5 block text-xs text-neutral-500">
                    发起联采计划，聚合多方需求以量换价
                  </span>
                </span>
              </button>
            </div>
            <button
              onClick={onClose}
              className="mt-4 w-full rounded-lg border border-neutral-200 py-2 text-sm text-neutral-500 transition-colors hover:bg-neutral-50 hover:text-black"
            >
              取消
            </button>
          </div>
        )}

        {/* 第二步：直接采购需求 */}
        {step === "direct" && (
          <div className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={labelCls}>采购数量 *</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={0}
                    value={form.quantity}
                    onChange={set("quantity")}
                    placeholder="如 100"
                    className={inputCls}
                  />
                  <input
                    value={form.unit}
                    onChange={set("unit")}
                    className={`${inputCls} w-20`}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>期望单价（元）*</label>
                <input
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={set("price")}
                  placeholder="如 7300"
                  className={inputCls}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>采购需求说明</label>
              <textarea
                rows={3}
                value={form.note}
                onChange={set("note")}
                placeholder="如：需要原厂包装、分批到货、提供检测报告等要求…"
                className={`${inputCls} resize-none`}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={labelCls}>联系人</label>
                <input
                  value={form.contact}
                  onChange={set("contact")}
                  placeholder="采购负责人"
                  className={inputCls}
                />
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>联系电话</label>
                <input
                  value={form.phone}
                  onChange={set("phone")}
                  placeholder="手机 / 座机"
                  className={inputCls}
                />
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button
                onClick={() => setStep("choose")}
                className="flex-none rounded-lg border border-neutral-200 px-4 py-2 text-sm text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-black"
              >
                返回
              </button>
              <button
                onClick={() => submit("direct")}
                className="gradient-bg flex-1 rounded-lg py-2 text-sm font-medium text-white transition-all hover:opacity-90 active:scale-[0.98]"
              >
                提交采购需求
              </button>
            </div>
          </div>
        )}

        {/* 第二步：联合采购发起 */}
        {step === "joint" && (
          <div className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-5">
            <div className="space-y-1.5">
              <label className={labelCls}>联采计划说明</label>
              <textarea
                rows={2}
                value={form.note}
                onChange={set("note")}
                placeholder="如：集中采购该型号，凑量争取更优价格与交期…"
                className={`${inputCls} resize-none`}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={labelCls}>期望采购量</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={0}
                    value={form.quantity}
                    onChange={set("quantity")}
                    placeholder="如 500"
                    className={inputCls}
                  />
                  <input
                    value={form.unit}
                    onChange={set("unit")}
                    className={`${inputCls} w-20`}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>期望单价（元）*</label>
                <input
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={set("price")}
                  placeholder="如 7000"
                  className={inputCls}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={labelCls}>报名截止日期</label>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={set("deadline")}
                  className={inputCls}
                />
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>发起人联系方式</label>
                <input
                  value={form.phone}
                  onChange={set("phone")}
                  placeholder="手机号"
                  className={inputCls}
                />
              </div>
            </div>
            <p className="rounded-lg bg-violet-50/70 px-3 py-2 text-xs text-violet-600">
              联合采购发起后，其他采购方可报名参与，按量锁定更优价格。
            </p>
            <div className="flex gap-3 pt-1">
              <button
                onClick={() => setStep("choose")}
                className="flex-none rounded-lg border border-neutral-200 px-4 py-2 text-sm text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-black"
              >
                返回
              </button>
              <button
                onClick={() => submit("joint")}
                className="gradient-bg flex-1 rounded-lg py-2 text-sm font-medium text-white transition-all hover:opacity-90 active:scale-[0.98]"
              >
                发起联合采购
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
