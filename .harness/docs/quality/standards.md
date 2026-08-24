# Quality Standards — 众采平台 MVP

> 对应技术选型：`docs/tech/tech-selection.md`；CI 暂不配置，本地命令如下。

## Test Command

```bash
npm test            # 后续引入 Vitest 后执行（当前阶段无测试目录）
```

## Lint Command

```bash
npm run lint        # Next.js 内置 ESLint（`next lint`）
```

## Requirements

- Minimum test coverage: 80%（上线前达成）
- All tests must pass before PR
- No lint errors
- No type errors（TypeScript strict 模式）

## Test Strategy

- Unit tests for pure functions and business logic（金额计算、合同状态机、募集结算判定）
- Integration tests for API endpoints（下单、支付回调验签、退款幂等）
- Do NOT mock the database in integration tests（用本地 Postgres 实例）
- 支付回调必须验签后再处理，回调处理幂等

## Definition of Done

A task is done when:
1. Feature works as described in acceptance criteria
2. Tests written and passing（新增功能须有对应测试）
3. No new lint errors
4. PR created with description of changes
5. 涉及资金/合同状态变更的改动须通过人工 review

## Code Constraints（来自技术选型）

- 金额一律以「分」为单位整数存储，禁止浮点
- 支付回调必须验签；回调处理幂等（以 channelTxnId 去重）
- `app/` 路由层不直接操作 Prisma，统一走 `lib/` 服务层
- 供应商签字令牌 72h 过期，签字后作废
