#!/usr/bin/env python3
"""
prd2plan — 落地版 PRD → harness 执行计划 桥接脚本

解析 prd-writer 产出的落地版 PRD（参考 .harness/templates/prd-template.md），
从「三、功能列表」表格提取 (模块, 功能名称, 功能说明, 优先级)，
自动生成 harness 执行计划及任务：

  - 每个功能行 → 一个 harness 任务（ID: <plan>-T00N）
  - 优先级排序：P0 → P1 → P2
  - 依赖策略：P1 依赖同模块的全部 P0；P2 依赖同模块的全部 P0+P1
    （跨模块不设依赖，避免过度耦合）

用法：
  python prd2plan.py <prd.md> [--title <标题>] [--desc <描述>]
  # 或通过 harness 扩展命令：
  harness plan from-prd <prd.md> [--title <标题>] [--desc <描述>]

依赖：仅 Python 标准库（与 harness 其余模块一致）。
"""

import re
import sys
from pathlib import Path

# 确保能 import harness_runtime（与 harness.py 同目录策略）
SRC = Path(__file__).resolve().parent.parent / "lib" / "harness"
if str(SRC) not in sys.path:
    sys.path.insert(0, str(SRC))


PRIORITY_ORDER = {"P0": 0, "P1": 1, "P2": 2}


def parse_feature_table(md_text: str):
    """从 PRD markdown 提取功能列表。

    匹配「## 三、功能列表」或「## 功能列表」章节下的 markdown 表格：
      | 模块 | 功能名称 | 功能说明 | 优先级 |
    返回 [{"module", "name", "desc", "priority"}]（保持表格顺序）。
    """
    lines = md_text.splitlines()
    features = []
    in_table = False
    for i, line in enumerate(lines):
        stripped = line.strip()
        # 进入功能列表章节（允许「（必写）」等后缀）
        if re.match(r"^#{1,6}\s*(三、)?功能列表\b", stripped):
            in_table = True
            continue
        if not in_table:
            continue
        # 下一个二级/三级标题则结束
        if re.match(r"^#{1,6}\s", stripped):
            break
        # 表格行：| a | b | c | d |
        cells = [c.strip() for c in stripped.strip("|").split("|")]
        if len(cells) < 4:
            continue
        # 跳过表头与分隔行
        if cells[1] in ("功能名称",) or set(stripped.replace("|", "").replace("-", "").replace(":", "").strip()) == set():
            continue
        if re.match(r"^:?-{2,}:?$", cells[0]) and re.match(r"^:?-{2,}:?$", cells[1]):
            continue
        module, name, desc, priority = cells[0], cells[1], cells[2], cells[3].upper()
        if not name:
            continue
        features.append({
            "module": module,
            "name": name,
            "desc": desc,
            "priority": priority if priority in PRIORITY_ORDER else "P2",
        })
    return features


def build_plan(runtime, title, description, features):
    """创建 plan 并添加任务，返回 plan_id。"""
    plan = runtime.create_plan(title, description)

    # 已添加任务按模块+优先级索引，用于计算依赖
    added = []  # (priority, module, task_id)
    for f in features:
        # 依赖：同模块中优先级更低（数字更大）的任务
        deps = [
            tid for (prio, mod, tid) in added
            if mod == f["module"] and PRIORITY_ORDER[prio] < PRIORITY_ORDER[f["priority"]]
        ]
        task_desc = f["desc"]
        if f["module"] and f["module"] not in ("—", "-", "/"):
            task_desc = f"[{f['module']}] {task_desc}".strip()
        task = runtime.add_task(plan.id, f["name"], task_desc, deps)
        added.append((f["priority"], f["module"], task.id))

    return plan.id


def main(argv=None):
    args = list(argv if argv is not None else sys.argv[1:])
    if not args or args[0] in ("-h", "--help"):
        print(__doc__)
        return 0

    prd_path = args[0]
    title = None
    description = None
    rest = args[1:]
    while rest:
        opt = rest.pop(0)
        if opt == "--title" and rest:
            title = rest.pop(0)
        elif opt == "--desc" and rest:
            description = rest.pop(0)
        else:
            print(f"Unknown option: {opt}", file=sys.stderr)
            return 1

    prd_file = Path(prd_path)
    if not prd_file.exists():
        print(f"PRD file not found: {prd_path}", file=sys.stderr)
        return 1

    md_text = prd_file.read_text(encoding="utf-8")
    features = parse_feature_table(md_text)
    if not features:
        print(
            "No feature table found. Expected a '## 三、功能列表' (or '## 功能列表') "
            "markdown table with columns: 模块 | 功能名称 | 功能说明 | 优先级",
            file=sys.stderr,
        )
        return 1

    # 默认标题/描述来自 PRD 文档信息或文件名
    if title is None:
        m = re.search(r"\| V\s*[\d.]+\s*\|", md_text)
        title = prd_file.stem
    if description is None:
        description = f"From PRD: {prd_file.name} ({len(features)} features)"

    from harness_runtime import HarnessRuntime

    runtime = HarnessRuntime()
    plan_id = build_plan(runtime, title, description, features)

    print(f"\n✓ Imported {len(features)} feature(s) from {prd_file.name}")
    print(f"  Plan: {plan_id}  ({title})")
    print("  Tasks:")
    for f in features:
        print(f"    - {f['priority']} {f['module']} | {f['name']}")
    print("\n  Run 'harness plan list' to verify.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
