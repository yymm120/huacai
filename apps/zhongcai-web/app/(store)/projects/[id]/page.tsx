import { JoinCard } from "components/project/join-card";
import { fetchProject } from "lib/api";
import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata = {
  title: "计划详情",
};

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await fetchProject(id);
  if (!project) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* 面包屑 */}
      <nav className="flex items-center gap-1 text-xs text-neutral-400">
        <Link href="/" className="transition-colors hover:text-black">
          首页
        </Link>
        <span>/</span>
        <Link href="/projects" className="transition-colors hover:text-black">
          项目列表
        </Link>
        <span>/</span>
        <span className="truncate text-neutral-600">{project.title}</span>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-3">
        {/* 左侧：项目详情 */}
        <div className="animate-fadeUp lg:col-span-2">
          <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
            <div className="aspect-[16/9]" style={{ background: project.image }} />
          </div>

          <div className="mt-6">
            <span className="text-xs font-medium uppercase tracking-widest text-neutral-400">
              {project.category}
            </span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {project.title}
            </h1>
            <p className="mt-3 text-neutral-600">{project.subtitle}</p>
          </div>

          <div className="mt-8 border-t border-neutral-200 pt-8">
            <h2 className="text-sm font-medium uppercase tracking-widest text-neutral-400">
              项目详情
            </h2>
            <div className="prose prose-neutral mt-4 max-w-none text-sm leading-7 text-neutral-600 prose-p:my-3">
              <p>
                本项目为众采平台联采计划。发起人已与供应商签订计划采购合同，价格已锁定。
                参与用户可选择直邮到家或入仓代售（由华兔电商平台统一售卖并提供发货服务）。
              </p>
              <p>
                募集达到目标金额后，项目进入生产期；未达标将全额退款（T+3 原路退回）。
                以下为产品规格与交付说明（骨架阶段为占位内容，接入数据后替换）。
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-neutral-200 pt-8">
            <h2 className="text-sm font-medium uppercase tracking-widest text-neutral-400">
              交付说明
            </h2>
            <div className="prose prose-neutral mt-4 max-w-none text-sm leading-7 text-neutral-600 prose-p:my-3">
              <p>
                直邮到家：募集结束后按订单收货地址依次发货，预计 X 个工作日内送达。
              </p>
              <p>
                入仓代售：商品进入华兔电商平台仓库，由平台统一上架售卖并代为发货，
                销售回款按约定周期结算。
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-neutral-200 pt-8">
            <h2 className="text-sm font-medium uppercase tracking-widest text-neutral-400">
              供应商 / 工厂信息
            </h2>
            {project.supplier ? (
              <>
                <div className="mt-4 grid gap-4 rounded-lg border border-neutral-200 p-5 sm:grid-cols-2">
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
              <p className="mt-4 text-sm text-neutral-500">
                供应商信息待平台核实后展示。
              </p>
            )}
          </div>

          <div className="mt-8 border-t border-neutral-200 pt-8">
            <h2 className="text-sm font-medium uppercase tracking-widest text-neutral-400">
              风险说明
            </h2>
            <div className="prose prose-neutral mt-4 max-w-none text-sm leading-7 text-neutral-600 prose-p:my-3">
              <p>
                参与联采存在生产周期与交付时间波动风险；价格已在合同中锁定，但交付时间
                可能因生产排期顺延，平台将及时同步进度。
              </p>
            </div>
          </div>
        </div>

        {/* 右侧：sticky 加入卡片 */}
        <div className="animate-fadeUp [animation-delay:120ms]">
          <JoinCard project={project} />
        </div>
      </div>
    </div>
  );
}
