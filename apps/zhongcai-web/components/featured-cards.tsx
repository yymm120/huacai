"use client";

import { ProcurementModal } from "components/procurement-modal";
import { ProductThumb } from "components/product-thumb";
import { FeaturedProduct, SupplierQuote } from "lib/types";
import { useState } from "react";
import { toast } from "sonner";

const fmt = (n: number) => (Number.isFinite(n) ? n.toLocaleString("zh-CN") : "—");

/** 精选产品卡片：展示供应商主要产品 SKU（图/品牌/型号/单价），可发起采购。 */
export function FeaturedCards({ items }: { items: FeaturedProduct[] }) {
  const [procure, setProcure] = useState<{
    product: string;
    sku: SupplierQuote;
  } | null>(null);

  if (items.length === 0) return null;
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((p) => {
          const sku = p.sku ?? null;
          return (
            <div
              key={p.name}
              className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative">
                <ProductThumb
                  name={sku?.brand || p.name}
                  image={sku?.image || p.image}
                  className="aspect-[4/3] w-full"
                  rounded="rounded-none"
                />
                {p.tag && (
                  <span className="gradient-bg absolute left-2 top-2 rounded-full px-2 py-0.5 text-xs font-semibold text-white shadow-sm">
                    {p.tag}
                  </span>
                )}
                <span className="absolute bottom-2 right-2 rounded-md bg-black/60 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
                  {sku ? `¥${fmt(sku.price)} / ${sku.unit || "—"}` : p.priceRange}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <p className="line-clamp-2 min-h-[2.5rem] text-sm leading-snug text-neutral-800">
                  {p.name}
                </p>
                {sku ? (
                  <p className="mt-1 truncate text-xs text-neutral-500">
                    供应商 {sku.supplier} · {sku.brand} {sku.model}
                  </p>
                ) : (
                  <p className="mt-1 line-clamp-1 text-xs text-neutral-400">{p.desc}</p>
                )}
                <div className="mt-2.5 flex items-center justify-between text-xs">
                  {sku || p.moq ? (
                    <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-neutral-600">
                      起订量 {sku ? `${fmt(sku.moq)} ${sku.unit}` : p.moq}
                    </span>
                  ) : null}
                  <span className="text-neutral-400">{p.inquiries}次采购</span>
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => {
                      if (sku) setProcure({ product: p.name, sku });
                      else
                        toast("示例功能", {
                          description: "「发起采购」接入后端后实现",
                        });
                    }}
                    className="gradient-bg flex-1 rounded-lg py-1.5 text-xs font-medium text-white transition-all hover:opacity-90 active:scale-[0.97]"
                  >
                    发起采购
                  </button>
                  <button
                    onClick={() =>
                      toast("示例功能", { description: "「查看详情」接入后端后实现" })
                    }
                    className="flex-1 rounded-lg border border-neutral-200 py-1.5 text-xs text-neutral-600 transition-colors hover:border-neutral-300 hover:text-black"
                  >
                    查看详情
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {procure && (
        <ProcurementModal
          product={procure.product}
          sku={procure.sku}
          onClose={() => setProcure(null)}
        />
      )}
    </>
  );
}
