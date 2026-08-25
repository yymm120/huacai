"use client";

import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { FilterGroup } from "lib/types";
import { cn } from "lib/utils";
import { useState } from "react";

/** 单个筛选分组：标题可折叠 + 选项胶囊（单选）。 */
function FilterGroupBlock({
  group,
  selected,
  onSelect,
}: {
  group: FilterGroup;
  selected: string;
  onSelect: (opt: string) => void;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-neutral-100 py-4">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-sm font-medium">{group.name}</span>
        <ChevronDownIcon
          className={cn(
            "h-4 w-4 text-neutral-400 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      {open && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {group.options.map((opt) => {
            const active = selected === opt;
            return (
              <button
                key={opt}
                onClick={() => onSelect(opt)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs transition-all active:scale-95",
                  active
                    ? "gradient-bg border-transparent font-medium text-white shadow-sm"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:text-black",
                )}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** 左侧筛选面板：行业领域 + 各筛选分组。 */
export function FilterSidebar({
  categories,
  groups,
  selectedCategory,
  onCategory,
  selections,
  onSelect,
}: {
  categories: string[];
  groups: FilterGroup[];
  selectedCategory: string;
  onCategory: (c: string) => void;
  selections: Record<string, string>;
  onSelect: (group: string, opt: string) => void;
}) {
  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {/* 行业领域 */}
      <div className="border-b border-neutral-100 py-4">
        <h3 className="text-sm font-medium">行业领域</h3>
        <ul className="mt-3 space-y-0.5">
          {["全部", ...categories].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <li key={cat}>
                <button
                  onClick={() => onCategory(cat)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-sm transition-colors active:scale-[0.99]",
                    active
                      ? "bg-neutral-100 font-medium text-black"
                      : "text-neutral-600 hover:bg-neutral-50 hover:text-black",
                  )}
                >
                  {cat}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 筛选分组 */}
      {groups.map((g) => (
        <FilterGroupBlock
          key={g.name}
          group={g}
          selected={selections[g.name] ?? "不限"}
          onSelect={(opt) => onSelect(g.name, opt)}
        />
      ))}
    </div>
  );
}
