# CLAUDE.md ！ Agent Entry Point

> This file is auto-loaded by Claude Code. Keep it concise and up-to-date.

## Repository Overview

<!-- TODO: 1-2 sentences describing what this repo does -->

## Tech Stack

<!-- TODO: List main technologies, e.g.:
- Runtime: Node.js 20 / Python 3.12 / Go 1.22
- Framework: Next.js 14 / FastAPI / Gin
- Database: PostgreSQL via Supabase
- Testing: Vitest / pytest / go test
-->

## How to Run

```bash
# Install dependencies
# TODO: e.g. npm install / pip install -e . / go mod download

# Start dev server
# TODO: e.g. npm run dev / uvicorn main:app --reload

# Run tests
# TODO: e.g. npm test / pytest / go test ./...

# Lint
# TODO: e.g. npm run lint / ruff check . / golangci-lint run
```

## Architecture

See `.harness/docs/architecture/overview.md` for full details.

Key constraint: <!-- TODO: e.g. "Never import from ui/ into service/" -->

## Active Work

See `.harness/docs/plans/active/` for current execution plans.

## Agent Guidelines

- Read `.harness/docs/` before starting any task
- Create a branch per task: `harness/<plan-id>-<task-id>`
- Run tests before creating a PR
- If blocked or uncertain about architecture decisions, stop and ask the human
- Update `.harness/docs/plans/active/<plan>.json` task status as you work

## Multi-Agent Coordination

Multiple agents can work in parallel on the same repo. Coordination is done via the
shared plan JSON file ！ no orchestrator needed.

**Protocol (follow exactly):**

1. Read `.harness/docs/plans/active/` ！ find the latest active plan
2. Find a task where `status == "pending"` AND all `dependencies` are `"done"`
3. **Claim it immediately**: set `status = "in_progress"` in the JSON before doing any work
   ！ this prevents another agent from picking up the same task
4. Work on the task, commit to branch `harness/<plan-id>-<task-id>`
5. When done: set `status = "done"`, add `pr_url`
6. Go back to step 2 ！ pick the next available task

**If no pending task is available:** all tasks are either in_progress (another agent has
them) or blocked by unfinished dependencies. Stop and wait, or notify the human.

**Never** start a task without claiming it first. **Never** modify another agent's
`in_progress` task.
