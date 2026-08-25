"use client";

import LoadingDots from "components/loading-dots";
import { btnPrimary, cn, inputClass } from "lib/utils";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { toast } from "sonner";

const FIELD_LABEL = "block text-sm font-medium text-neutral-700";
const SECTION_TITLE = "text-base font-medium text-neutral-900";

type Delivery = "自选仓" | "平台仓" | "入仓代售";

const DELIVERY_OPTIONS: {
  key: Delivery;
  title: string;
  desc: string;
}[] = [
  {
    key: "自选仓",
    title: "直邮到自选仓",
    desc: "直邮到您指定的仓库/收货地址，需填写收货资料",
  },
  {
    key: "平台仓",
    title: "直邮到平台仓",
    desc: "直邮到华兔平台仓库，由平台统一代发",
  },
  {
    key: "入仓代售",
    title: "入仓代售",
    desc: "商品入平台仓库，统一售卖并代发货",
  },
];

/** 发起计划表单：两列布局 + 图片选择 + 交付方式与收货资料联动。 */
export function ProjectForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [delivery, setDelivery] = useState<Delivery>("平台仓");
  const [image, setImage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onPickImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    // 模拟提交；接入后端后替换为 API 调用
    setTimeout(() => {
      setSubmitting(false);
      toast.success("计划创建成功", {
        description: "已提交供应商信息供平台核实，通过后即可开始募集",
      });
      router.push("/projects");
    }, 1200);
  };

  return (
    <form className="mt-8" onSubmit={onSubmit}>
      {/* 两列栅格：01|02 一行，03|04 一行，减少纵向滚动摩擦 */}
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-2">
        {/* 01 基本信息 */}
        <section>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-500">
              01
            </span>
            <h2 className={SECTION_TITLE}>基本信息</h2>
          </div>
          <div className="mt-4 space-y-5 rounded-xl border border-neutral-200 bg-white p-6">
            <div>
              <label className={FIELD_LABEL}>
                产品名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="如：桌面智能早餐机"
                className={`${inputClass} mt-2`}
              />
            </div>
            <div>
              <label className={FIELD_LABEL}>
                产品规格 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="如：型号 / 尺寸 / 材质"
                className={`${inputClass} mt-2`}
              />
            </div>
            <div>
              <label className={FIELD_LABEL}>产品图片</label>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onPickImage}
              />
              {image ? (
                <div className="relative mt-2 inline-block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image}
                    alt="产品图片预览"
                    className="h-24 w-24 rounded-lg border border-neutral-200 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImage(null)}
                    aria-label="移除图片"
                    className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-500 shadow-sm transition-colors hover:text-black"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="mt-2 flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-neutral-300 text-neutral-400 transition-colors hover:border-neutral-400 hover:text-neutral-500"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z"
                    />
                  </svg>
                  <span className="text-xs">点击上传</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 02 募集设置 */}
        <section>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-500">
              02
            </span>
            <h2 className={SECTION_TITLE}>募集设置</h2>
          </div>
          <div className="mt-4 space-y-5 rounded-xl border border-neutral-200 bg-white p-6">
            <div>
              <label className={FIELD_LABEL}>
                目标数量（件）<span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                required
                placeholder="100"
                className={`${inputClass} mt-2`}
              />
            </div>
            <div>
              <label className={FIELD_LABEL}>
                目标单价（元/件）<span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={0.01}
                step={0.01}
                required
                placeholder="199.00"
                className={`${inputClass} mt-2`}
              />
            </div>
            <div>
              <label className={FIELD_LABEL}>
                最低联采数量（件）<span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                step={1}
                required
                placeholder="如：2"
                className={`${inputClass} mt-2`}
              />
              <p className="mt-1.5 text-xs text-neutral-400">
                参与者单笔最少需认购的件数
              </p>
            </div>
            <div>
              <label className={FIELD_LABEL}>
                募集截止时间 <span className="text-red-500">*</span>
              </label>
              <input type="date" required className={`${inputClass} mt-2`} />
            </div>
            <div>
              <label className={FIELD_LABEL}>募集目标说明</label>
              <textarea
                rows={3}
                placeholder="向参与者说明募集目标与资金用途…"
                className={`${inputClass} mt-2 resize-none`}
              />
            </div>
          </div>
        </section>

        {/* 03 供应商 / 工厂信息 */}
        <section>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-500">
              03
            </span>
            <h2 className={SECTION_TITLE}>供应商 / 工厂信息</h2>
          </div>
          <div className="mt-4 space-y-5 rounded-xl border border-neutral-200 bg-white p-6">
            <div>
              <label className={FIELD_LABEL}>
                公司名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="如：苏州智造科技有限公司"
                className={`${inputClass} mt-2`}
              />
            </div>
            <div>
              <label className={FIELD_LABEL}>
                联系人 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="如：王建国"
                className={`${inputClass} mt-2`}
              />
            </div>
            <div>
              <label className={FIELD_LABEL}>
                联系电话 <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="手机号或座机"
                className={`${inputClass} mt-2`}
              />
            </div>
            <div>
              <label className={FIELD_LABEL}>联系邮箱</label>
              <input
                type="email"
                placeholder="supplier@example.com"
                className={`${inputClass} mt-2`}
              />
            </div>
            <div>
              <label className={FIELD_LABEL}>工厂地址</label>
              <input
                type="text"
                placeholder="省 / 市 / 区 + 详细地址"
                className={`${inputClass} mt-2`}
              />
            </div>
            <p className="text-xs text-neutral-400">
              提交后由平台核实，通过后展示给参与者
            </p>
          </div>
        </section>

        {/* 04 交付方式 */}
        <section>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-500">
              04
            </span>
            <h2 className={SECTION_TITLE}>交付方式</h2>
          </div>
          <div className="mt-4 space-y-3 rounded-xl border border-neutral-200 bg-white p-6">
            {DELIVERY_OPTIONS.map((opt) => {
              const active = delivery === opt.key;
              return (
                <label
                  key={opt.key}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors",
                    active
                      ? "border-violet-300 bg-violet-50/60"
                      : "border-neutral-200 hover:border-neutral-300",
                  )}
                >
                  <input
                    type="radio"
                    name="delivery"
                    value={opt.key}
                    checked={active}
                    onChange={() => setDelivery(opt.key)}
                    className="mt-0.5 accent-violet-500"
                  />
                  <span>
                    <span className="block text-sm font-medium">
                      {opt.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-neutral-500">
                      {opt.desc}
                    </span>
                  </span>
                </label>
              );
            })}

            {/* 直邮到自选仓 → 需要填写收货资料 */}
            {delivery === "自选仓" && (
              <div className="animate-fadeIn space-y-4 rounded-lg border border-neutral-100 bg-neutral-50/60 p-4">
                <p className="text-xs font-medium uppercase tracking-widest text-neutral-400">
                  收货资料
                </p>
                <div>
                  <label className={FIELD_LABEL}>
                    收货人 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="收货人姓名"
                    className={`${inputClass} mt-1.5`}
                  />
                </div>
                <div>
                  <label className={FIELD_LABEL}>
                    联系电话 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="手机号"
                    className={`${inputClass} mt-1.5`}
                  />
                </div>
                <div>
                  <label className={FIELD_LABEL}>
                    收货地址 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="省 / 市 / 区 + 详细地址"
                    className={`${inputClass} mt-1.5`}
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className={`${btnPrimary} mt-10 ${submitting ? "opacity-60" : ""}`}
      >
        {submitting ? (
          <>
            <LoadingDots className="bg-white" />
            正在创建…
          </>
        ) : (
          "创建计划并生成合同"
        )}
      </button>
      <p className="mt-3 text-center text-xs text-neutral-400">
        提交即表示同意平台服务协议与募集规则
      </p>
    </form>
  );
}
