# AGENTS.md ！ Agent Entry Point (Codex / OpenAI)

> This file is the entry point for OpenAI Codex and other agents.

## What This Repo Does

<!-- TODO: 1-2 sentences -->

## Setup

```bash
# TODO: commands to install and run
```

## Testing

```bash
# TODO: command to run tests
# All tests must pass before submitting a PR
```

## Code Style

<!-- TODO: key conventions, e.g.:
- Use TypeScript strict mode
- No `any` types
- Functions under 50 lines
-->

## Repository Knowledge

Structured documentation lives in `.harness/docs/`:
- `architecture/overview.md` ！ system design
- `product/requirements.md` ！ what we're building
- `quality/standards.md` ！ quality bar
- `plans/active/` ！ current execution plans (JSON)

## Constraints

<!-- TODO: hard rules the agent must not violate, e.g.:
- Never commit secrets or API keys
- Never modify migration files directly
- Always add tests for new functionality
-->

## Multi-Agent Coordination

Multiple agents (Claude Code sessions, Codex, or any other agent) can work on this
repo in parallel. Coordination happens through the shared plan JSON ！ no central
orchestrator.

**Protocol:**

1. Read `.harness/docs/plans/active/` ！ find the active plan
2. Find a task: `status == "pending"` AND all items in `dependencies` are `"done"`
3. **Claim it first**: write `status = "in_progress"` to the JSON before touching any code
4. Work on the task on branch `harness/<plan-id>-<task-id>`
5. Run tests, open PR, then set `status = "done"` and record `pr_url`
6. Repeat from step 2

**If no task is claimable:** either all pending tasks have unmet dependencies, or
another agent has claimed everything. Stop and report to the human.

## When to Stop and Ask

- Architecture decisions that affect multiple modules
- Security-sensitive changes
- Anything that requires production access
- Dependency conflict between tasks (two tasks need to modify the same file)
