# Architecture Overview — 众采平台（众筹联采平台）

> 完整技术选型文档：`docs/tech/tech-selection.md`（V1.0.0，已冻结确认）
> 需求来源：落地版 PRD `docs/prd/zhongcai-platform-prd.md`

## System Diagram

```
                     ┌──────────────────────────────┐
                     │    zhongcai-web (Next.js)    │
                     │  (App Router, TS, Tailwind4) │
  浏览器 ──HTTPS──▶  │  /plans  /contracts  /orders │──▶ zhongcai-api (axum)
  (用户/供应商)      │  /me     /pay-callback       │      └─▶ PostgreSQL (Diesel)
                     │  Excel 驱动展示数据          │──▶ 腾讯云短信（验证码）
                     └──────────────┬───────────────┘
                                    │ 支付回调（验签）
                                    ▼
                    ┌──────────────────────────────┐
                    │  微信支付 / 支付宝（服务端）  │
                    └──────────────────────────────┘
                                    │
                    定时任务（Node cron）
                    募集截止结算 → 达标:进入生产期 / 未达标:全额退款
```

## Key Components

| Component | Responsibility | Location |
|-----------|---------------|----------|
| 计划模块 | 发起/浏览/详情/加入，募集进度 | `app/(plans)/` |
| 合同模块 | 合同生成、发送链接、签字状态机、PDF 导出 | `app/(contracts)/` |
| 订单/支付模块 | 下单、托管支付、回调验签、退款 | `app/(orders)/`, `lib/pay/` |
| 用户模块 | 短信验证码登录/注册、个人中心 | `apps/zhongcai-api` auth 模块, `app/(me)/` |
| 募集结算 | 截止判定、达标/退款触发 | `jobs/`（cron） |
| 共享层 | Diesel schema、后端 service/repository、Excel 数据层 | `lib/`, `apps/zhongcai-api/src/` |

## Data Model

核心实体：User / Plan / Contract / SignatureToken / Order / Payment / Refund / LedgerEntry。
关系：Plan 1—1 Contract；Contract 1—N SignatureToken；Plan 1—N Order；Order 1—N Payment；Order 1—0..1 Refund。
金额一律以「分」为单位整数存储；支付成功、台账入账须同一事务。

## Dependency Rules

- `app/` 路由层只调用 `lib/` 服务层，不直接操作 Prisma
- `lib/pay/` 只做支付接入，业务校验放服务层
- 服务层禁止裸 `fetch` 副作用；支付回调必须验签
- `lib/` 内按领域分包（plans/contracts/orders/auth），禁止循环依赖

## Key Decisions

- ADR-001 资金安全：募集达标前款项不可动用，退款幂等（Refund 按 orderId 唯一），每日对账
- ADR-002 合同状态机：draft → sent → signed（锁价）/ rejected / expired（72h），重新发送回 sent
- ADR-003 供应商免注册：一次性 SignatureToken（256bit，72h），签字后作废，PDF 含令牌指纹
- ADR-004 募集结算：cron 每分钟扫描，达标进生产期 / 未达标逐笔原路退款（T+3），按计划加锁防重入
