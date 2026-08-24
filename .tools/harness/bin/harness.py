#!/usr/bin/env python3
"""
harness — Harness Engineering CLI (Python dispatcher)

Windows-compatible launcher that mirrors the official bash `harness` CLI
(https://github.com/PIGU-PPPgu/harness-skill-v2). All logic lives in the
Python modules under lib/harness/; this file only dispatches to them.

"Humans steer. Agents execute."
"""

import os
import sys
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent / "lib" / "harness"
if str(SRC) not in sys.path:
    sys.path.insert(0, str(SRC))
# embeddable Python 的 ._pth 禁用 site/脚本目录自动入 path，需显式加入本目录
BIN_DIR = Path(__file__).resolve().parent
if str(BIN_DIR) not in sys.path:
    sys.path.insert(0, str(BIN_DIR))

VERSION = "2.2.0"
HARNESS_DIR = ".harness"
PLANS_DIR = Path(HARNESS_DIR) / "docs" / "plans" / "active"


def info(msg):
    print(f"\u2139 {msg}")


def success(msg):
    print(f"\u2713 {msg}")


def warn(msg):
    print(f"\u26a0 {msg}")


def error(msg):
    print(f"\u2717 {msg}")
    sys.exit(1)


# ── init ──────────────────────────────────────────────────────────────────────
def cmd_init():
    from harness_runtime import HarnessRuntime
    HarnessRuntime().initialize()


# ── plan ──────────────────────────────────────────────────────────────────────
def cmd_plan_create(title, desc):
    from harness_runtime import HarnessRuntime
    plan = HarnessRuntime().create_plan(title, desc)
    print(f"Plan ID: {plan.id}")


def cmd_plan_from_prd(prd_path, args):
    """扩展命令：从落地版 PRD 导入功能列表生成执行计划（prd-writer 集成）。"""
    import prd2plan
    return prd2plan.main([prd_path] + args)


def cmd_plan_task_add(plan_id, title, desc, deps=None):
    from harness_runtime import HarnessRuntime
    deps_list = deps.split(",") if deps else []
    task = HarnessRuntime().add_task(plan_id, title, desc, deps_list)
    print(f"Task ID: {task.id}")


def cmd_plan_list():
    if not PLANS_DIR.exists() or not list(PLANS_DIR.glob("*.json")):
        info("No active plans. Run: harness plan create <title> <desc>")
        return
    print("")
    print("Active plans:")
    for f in sorted(PLANS_DIR.glob("*.json")):
        import json
        d = json.loads(f.read_text(encoding="utf-8"))
        tasks = len(d.get("tasks", []))
        done = sum(1 for t in d.get("tasks", []) if t.get("status") == "done")
        print(f"  {d['id']}  [{done}/{tasks}]  {d['title']}")
    print("")


# ── run ───────────────────────────────────────────────────────────────────────
def cmd_run(plan_id=None):
    if not plan_id:
        plans = sorted(PLANS_DIR.glob("*.json"),
                       key=lambda p: p.stat().st_mtime, reverse=True)
        if not plans:
            error("No active plan. Run: harness plan create <title> <desc>")
        plan_id = plans[0].stem
    if not os.environ.get("ANTHROPIC_API_KEY"):
        error("ANTHROPIC_API_KEY not set")
    info(f"Starting agent loop for plan: {plan_id}")
    import agent_loop
    agent_loop.main([agent_loop.__file__, plan_id])


# ── check ─────────────────────────────────────────────────────────────────────
def cmd_check(args):
    import harness_check
    sys.argv = ["harness_check.py"] + list(args)
    harness_check.main()


# ── audit ─────────────────────────────────────────────────────────────────────
def cmd_audit(args):
    print("")
    info("Agent Readability Audit")
    print("\u2500" * 32)
    import checks.audit as audit
    report = audit.run_audit(Path("."))
    audit.print_audit(report, "--score" in args)
    sys.exit(0 if report.passed else 1)


# ── garden ────────────────────────────────────────────────────────────────────
def cmd_garden(args):
    print("")
    info("Garden \u2014 documentation & code hygiene")
    print("\u2500" * 32)
    mode = "all"
    if "--docs-only" in args:
        mode = "docs"
    elif "--code-only" in args:
        mode = "code"
    from checks.garden import run_garden, print_garden
    report = run_garden(Path("."), mode)
    print_garden(report)
    sys.exit(0 if report.passed else 1)


# ── golden-rules ──────────────────────────────────────────────────────────────
def cmd_golden_rules(args):
    print("")
    info("Golden Rules \u2014 code pattern check")
    print("\u2500" * 32)
    from checks.golden_rules import run_golden_rules, print_golden_rules
    report = run_golden_rules(Path("."))
    print_golden_rules(report)
    sys.exit(0 if report.passed else 1)


# ── logs ──────────────────────────────────────────────────────────────────────
def cmd_logs(args):
    log_dir = Path(HARNESS_DIR) / "logs"
    if not log_dir.exists():
        error("No logs directory. Run: harness init")
    if "--follow" in args:
        import time
        seen = {}
        try:
            while True:
                for f in sorted(log_dir.glob("*.log")):
                    size = f.stat().st_size
                    prev = seen.get(f, 0)
                    if size > prev:
                        with f.open("r", encoding="utf-8", errors="replace") as fh:
                            fh.seek(prev)
                            sys.stdout.write(fh.read())
                        seen[f] = size
                time.sleep(1)
        except KeyboardInterrupt:
            pass
    else:
        for f in sorted(log_dir.glob("*.log")):
            print(f"=== {f.name} ===")
            lines = f.read_text(encoding="utf-8", errors="replace").splitlines()
            for line in lines[-20:]:
                print(line)


# ── help ──────────────────────────────────────────────────────────────────────
def cmd_help():
    print("""
Harness Engineering v%s
"Humans steer. Agents execute."

SETUP
  init                              Generate CLAUDE.md, AGENTS.md, .harness/docs/

PLANNING
  plan create <title> <desc>        Create execution plan (JSON + state machine)
  plan from-prd <prd.md> [opts]     Import features from prd-writer PRD (extension)
  plan list                         List active plans
  plan task add <plan_id> <title> <desc> [deps]
                                    Add task to plan (deps: comma-separated task IDs)

EXECUTION
  run [plan_id]                     Start agent main loop (needs ANTHROPIC_API_KEY)

QUALITY
  check                             Run lint + typecheck + test + doc integrity
  check --only <lint|test|typecheck|harness-docs>
  check --skip <name>
  check --json                      JSON output for CI

  audit                             Agent readability score (0-100)
  audit --score                     Score only

  garden                            Doc freshness + code duplication scan
  garden --docs-only
  garden --code-only

  golden-rules                      Code pattern violations
  golden-rules --check

OBSERVABILITY
  logs [--follow]                   View agent logs

WORKFLOW
  1. harness init
  2. Edit CLAUDE.md + .harness/docs/architecture/overview.md
  3. harness plan create "Feature X" "Description"
  4. Use Claude Code or Codex \u2014 they read CLAUDE.md/AGENTS.md automatically
  5. harness check && harness audit   (before merging PR)
""" % VERSION)


def cmd_version():
    print(f"Harness Engineering v{VERSION}")


def main(argv=None):
    argv = list(argv if argv is not None else sys.argv[1:])
    if not argv:
        cmd_help()
        return 0

    cmd = argv[0]
    rest = argv[1:]

    if cmd == "init":
        cmd_init()
    elif cmd == "plan":
        if not rest:
            error("Unknown plan command: ")
        sub = rest[0]
        if sub == "create":
            if len(rest) < 3:
                error("Usage: harness plan create <title> <description>")
            cmd_plan_create(rest[1], rest[2])
        elif sub == "from-prd":
            if len(rest) < 2:
                error("Usage: harness plan from-prd <prd.md> [--title <t>] [--desc <d>]")
            cmd_plan_from_prd(rest[1], rest[2:])
        elif sub == "list":
            cmd_plan_list()
        elif sub == "task":
            if len(rest) < 2 or rest[1] != "add":
                error("Unknown plan task command: " + (rest[1] if len(rest) > 1 else ""))
            args = rest[2:]
            if len(args) < 3:
                error("Usage: harness plan task add <plan_id> <title> <description> [dep1,dep2,...]")
            cmd_plan_task_add(args[0], args[1], args[2], args[3] if len(args) > 3 else None)
        else:
            error(f"Unknown plan command: {sub}")
    elif cmd == "run":
        cmd_run(rest[0] if rest else None)
    elif cmd == "check":
        cmd_check(rest)
    elif cmd == "audit":
        cmd_audit(rest)
    elif cmd == "garden":
        cmd_garden(rest)
    elif cmd == "golden-rules":
        cmd_golden_rules(rest)
    elif cmd == "logs":
        cmd_logs(rest)
    elif cmd in ("help", "--help", "-h"):
        cmd_help()
    elif cmd in ("version", "--version", "-v"):
        cmd_version()
    elif cmd in ("swarm", "tasks", "agent", "enforce", "docs"):
        warn(f"'{cmd}' is deprecated. See: harness help")
    else:
        error(f"Unknown command: {cmd}. Run: harness help")
    return 0


if __name__ == "__main__":
    sys.exit(main())
