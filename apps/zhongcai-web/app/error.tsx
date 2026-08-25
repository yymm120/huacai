"use client";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto my-4 flex max-w-xl flex-col rounded-lg border border-neutral-200 bg-white p-8 md:p-12">
      <h2 className="text-xl font-bold text-neutral-900">出错了</h2>
      <p className="my-2 text-neutral-600">
        页面加载出现问题，这可能是临时故障，请重试。
      </p>
      <button
        className="mt-4 w-full rounded-md bg-emerald-600 p-3 text-white transition-colors hover:bg-emerald-700"
        onClick={() => reset()}
      >
        重试
      </button>
    </div>
  );
}
