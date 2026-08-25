"use client";

import { LinkIcon, CheckIcon } from "@heroicons/react/24/outline";
import { btnPrimary, btnSecondary, inputClass } from "lib/utils";
import { useState } from "react";
import { toast } from "sonner";

/** 合同页操作区：复制链接 + 供应商签字（乐观反馈）。 */
export function ContractActions({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  const [signed, setSigned] = useState(false);

  const copyLink = async () => {
    const url = `${window.location.origin}/contracts/${id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* clipboard 不可用时降级 */
    }
    setCopied(true);
    toast.success("链接已复制", {
      description: "发送给供应商即可进入签字页面",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const sign = () => {
    setSigned(true);
    toast.success("签字成功", {
      description: "合同已生效，价格正式锁定",
    });
  };

  return (
    <>
      {/* 操作区 */}
      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={copyLink} className={`${btnPrimary} !w-auto px-6`}>
          {copied ? (
            <>
              <CheckIcon className="h-4 w-4" /> 已复制
            </>
          ) : (
            <>
              <LinkIcon className="h-4 w-4" /> 发送链接给供应商
            </>
          )}
        </button>
        <button
          onClick={() =>
            toast.info("导出 PDF", {
              description: "接入后端后支持下载合同 PDF",
            })
          }
          className={btnSecondary}
        >
          导出 PDF
        </button>
      </div>

      {/* 供应商签字表单 */}
      <div className="mt-8 rounded-lg border border-neutral-200 bg-white p-6">
        <h2 className="text-sm font-medium uppercase tracking-widest text-neutral-400">
          供应商签字（免注册，凭链接进入）
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-neutral-700">
              签字人姓名
            </label>
            <input type="text" className={`${inputClass} mt-1`} />
          </div>
          <div>
            <label className="text-sm font-medium text-neutral-700">
              签字人身份
            </label>
            <input
              type="text"
              placeholder="如：XX 公司 / 职务"
              className={`${inputClass} mt-1`}
            />
          </div>
        </div>
        <button
          onClick={sign}
          disabled={signed}
          className={`${btnPrimary} mt-5 !w-auto px-8 ${
            signed ? "!bg-neutral-100 !text-neutral-500" : ""
          }`}
        >
          {signed ? (
            <>
              <CheckIcon className="h-4 w-4" /> 已签字
            </>
          ) : (
            "同意并签字"
          )}
        </button>
      </div>
    </>
  );
}
