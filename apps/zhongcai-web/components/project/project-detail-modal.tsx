"use client";

import { XMarkIcon } from "@heroicons/react/24/outline";
import { JoinCard } from "components/project/join-card";
import type { ProjectCardProps } from "components/project/project-card";
import { useEffect } from "react";

/**
 * 项目详情模态框：替代原 /projects/[id] 详情页。
 * 移动端为底部全宽抽屉，桌面端为居中对话框；Esc / 遮罩 / 关闭按钮均可退出。
 */
export function ProjectDetailModal({
  project,
  onClose,
}: {
  project: ProjectCardProps;
  onClose: () => void;
}) {
  // 打开时锁定背景滚动；Esc 关闭
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} 详情`}
    >
      {/* 遮罩 */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* 面板 */}
      <div className="animate-fadeUp relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-h-[85vh] sm:max-w-4xl sm:rounded-2xl">
        {/* 顶栏：分类 + 标题 + 关闭 */}
        <div className="flex flex-none items-center justify-between gap-3 border-b border-neutral-100 bg-neutral-50/70 px-5 py-3.5">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-widest text-neutral-400">
              {project.category}
            </p>
            <h2 className="truncate text-sm font-semibold text-neutral-900">
              {project.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="关闭详情"
            className="flex h-9 w-9 flex-none items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-black"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* 可滚动内容区 */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="p-5 sm:p-6">
            {/* 主图 + 副标题 */}
            <div
              className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-neutral-200"
              style={{ background: project.image }}
            />
            <p className="mt-4 text-sm leading-relaxed text-neutral-600 sm:text-base">
              {project.subtitle}
            </p>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
              {/* 移动端先展示加入卡片，再滚动阅读详情 */}
              <div className="lg:order-2">
                <JoinCard project={project} sticky={false} />
              </div>

              <div className="min-w-0 lg:order-1 lg:col-span-2">
                {/* 项目详情 */}
                <section>
                  <h3 className="text-sm font-medium uppercase tracking-widest text-neutral-400">
                    项目详情
                  </h3>
                  <div className="mt-3 space-y-3 text-sm leading-7 text-neutral-600">
                    <p>
                      本项目为众采平台联采计划。发起人已与供应商签订计划采购合同，价格已锁定。
                      参与用户可选择直邮到家或入仓代售（由华兔电商平台统一售卖并提供发货服务）。
                    </p>
                    <p>
                      募集达到目标金额后，项目进入生产期；未达标将全额退款（T+3
                      原路退回）。以下为产品规格与交付说明（骨架阶段为占位内容，接入数据后替换）。
                    </p>
                  </div>
                </section>

                {/* 交付说明 */}
                <section className="mt-6 border-t border-neutral-100 pt-6">
                  <h3 className="text-sm font-medium uppercase tracking-widest text-neutral-400">
                    交付说明
                  </h3>
                  <div className="mt-3 space-y-3 text-sm leading-7 text-neutral-600">
                    <p>
                      直邮到家：募集结束后按订单收货地址依次发货，预计 X
                      个工作日内送达。
                    </p>
                    <p>
                      入仓代售：商品进入华兔电商平台仓库，由平台统一上架售卖并代为发货，
                      销售回款按约定周期结算。
                    </p>
                  </div>
                </section>

                {/* 供应商 / 工厂信息 */}
                <section className="mt-6 border-t border-neutral-100 pt-6">
                  <h3 className="text-sm font-medium uppercase tracking-widest text-neutral-400">
                    供应商 / 工厂信息
                  </h3>
                  {project.supplier ? (
                    <>
                      <div className="mt-3 grid gap-4 rounded-lg border border-neutral-200 p-5 sm:grid-cols-2">
                        <div>
                          <p className="text-xs text-neutral-400">供应商名称</p>
                          <p className="mt-1 text-sm font-medium text-neutral-900">
                            {project.supplier.name}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-neutral-400">联系人</p>
                          <p className="mt-1 text-sm font-medium text-neutral-900">
                            {project.supplier.contactPerson}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-neutral-400">联系电话</p>
                          <p className="mt-1 text-sm font-medium text-neutral-900">
                            {project.supplier.phone}
                          </p>
                        </div>
                        <div className="flex items-end">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                            <svg
                              viewBox="0 0 24 24"
                              className="h-3.5 w-3.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="m4.5 12.75 6 6 9-13.5"
                              />
                            </svg>
                            平台已验证
                          </span>
                        </div>
                      </div>
                      <p className="mt-3 text-xs text-neutral-400">
                        联系方式已由平台核实后展示；参与者如需二次核验，可联系平台客服。
                      </p>
                    </>
                  ) : (
                    <p className="mt-3 text-sm text-neutral-500">
                      供应商信息待平台核实后展示。
                    </p>
                  )}
                </section>

                {/* 风险说明 */}
                <section className="mt-6 border-t border-neutral-100 pt-6">
                  <h3 className="text-sm font-medium uppercase tracking-widest text-neutral-400">
                    风险说明
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-neutral-600">
                    参与联采存在生产周期与交付时间波动风险；价格已在合同中锁定，但交付时间
                    可能因生产排期顺延，平台将及时同步进度。
                  </p>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
