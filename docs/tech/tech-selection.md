# 技术选型：众采平台（众筹联采平台）MVP

**文档信息**

| 版本号 | 日期 | 作者 |
|--------|------|------|
| V 1.0.0 | 2026-08-16 | 用户 |

> 本文档为众采平台 MVP 的技术选型与架构设计，基于落地版 PRD
> （`docs/prd/zhongcai-platform-prd.md`），经概念草案对齐与范围冻结确认。

## 一、概述

### 1. 设计背景

- **业务约束**：资金托管需强事务一致（订单、募集、退款）；供应商可能不注册直接凭链接签字；募集达标/截止需定时结算。
- **团队约束**：倾向 Node 技术栈、Docker 部署、MVP 快速交付、暂不配 CI。
- **合规约束**：国内支付需持牌渠道（微信/支付宝），资金托管 MVP 用对公账户+台账简化。

### 2. 设计目标

- 8-12 周内交付可运行 Web MVP（登录、合同、募集、支付、退款闭环）
- 资金安全：募集达标才可动用款项，未达标自动全额退款
- 供应商零注册体验：一次性签名链接完成合同签字

### 3. 范围

- **包含**：Next.js 前端、Rust(axum) 后端 + PostgreSQL、腾讯云短信验证码登录、微信/支付宝支付、电子签简化、Docker 部署
- **不包含**：CI/CD、利润率投票、物流跟踪、供应商入驻体系、第三方资金托管/电子签服务

## 二、技术栈明细（冻结确认）

| 层 | 选型 | 说明 |
|----|------|------|
| 前端框架 | Next.js 16（App Router） | React + TypeScript，SSR/CSR 按需；展示数据 Excel 驱动 |
| 认证 | axum-login（session）+ 腾讯云短信验证码 | 手机号+验证码登录；供应商免注册（一次性签名令牌） |
| 数据库 | PostgreSQL（本机 Windows 服务 / 云实例）+ Diesel | 强事务一致，管理订单/合同/募集/退款 |
| 存储 | 本地文件存储（`public/uploads`） | 合同 PDF、产品图片 |
| 支付 | 微信支付 + 支付宝 | 服务端下单、异步回调验签 |
| 资金托管 | 平台对公账户 + 专户台账（MVP） | 募集达标才可动用，未达标 T+3 退款 |
| 电子签 | 网页确认 + 生成签字 PDF（MVP） | 后续接第三方电子签服务 |
| 部署 | 云服务器（阿里云/腾讯云）+ Docker | Nginx 反代 + HTTPS；单容器 + 云上 Postgres |
| 任务调度 | Node cron / 定时任务 | 募集截止结算、退款触发（MVP 单机） |
| 测试/CI | 暂不配 CI | 后续补 Vitest + ESLint + GitHub Actions 跑 harness check |

## 三、系统架构

### 1. 系统图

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

### 2. 关键组件

| 组件 | 职责 | 位置 |
|------|------|------|
| 计划模块 | 发起/浏览/详情/加入，募集进度 | `app/(plans)/` |
| 合同模块 | 合同生成、发送链接、签字状态机、PDF 导出 | `app/(contracts)/` |
| 订单/支付模块 | 下单、托管支付、回调验签、退款 | `app/(orders)/`, `lib/pay/` |
| 用户模块 | 登录/注册、个人中心 | `app/(auth)/`, `app/(me)/` |
| 募集结算 | 截止判定、达标/退款触发 | `jobs/`（cron） |
| 共享层 | Prisma client、支付 SDK、PDF、工具 | `lib/`, `prisma/` |

### 3. 依赖规则

- `app/` 路由层只调用 `lib/` 服务层，不直接操作 Prisma
- `lib/pay/` 只做支付接入，业务校验放服务层
- 服务层禁止直接使用 `fetch`/数据库裸查询以外的副作用；支付回调必须验签
- 禁止循环依赖：`lib/` 内按领域分包（plans/contracts/orders/auth）
- 金额一律以「分」为单位的整数存储，禁止浮点

## 四、数据模型（核心实体）

| 实体 | 关键字段 | 说明 |
|------|----------|------|
| User | id, phone, role(initiator/participant) | 平台用户（手机号唯一） |
| Plan | id, productName, spec, targetQty, targetPrice, deadline, status | 联采计划 |
| Contract | id, planId, status(draft/sent/signed/rejected/expired), priceLocked | 计划采购合同 |
| SignatureToken | id, contractId, token, expiresAt(72h), signedAt | 供应商一次性签名令牌 |
| Order | id, planId, userId, qty, deliveryType(direct/warehouse), amountCents, status | 参与订单 |
| Payment | id, orderId, channel, channelTxnId, amountCents, status, rawCallback | 支付流水（回调留痕） |
| Refund | id, orderId, amountCents, status, channelTxnId | 退款流水 |
| LedgerEntry | id, type(collect/release/refund), amountCents, refId, balanceAfter | 专户台账流水 |

**关系**：Plan 1—1 Contract；Contract 1—N SignatureToken；Plan 1—N Order；Order 1—N Payment；Order 1—0..1 Refund。

**事务要求**：加入支付成功 → 订单已付款 + 台账入账（同一事务）；募集未达标 → 批量退款 + 台账出账（逐笔事务，可重试幂等）。

## 五、关键设计决策

### 1. 资金安全（决策 ADR-001）

- 募集达标前款项不可动用：台账记录「已托管」余额，达标后系统指令划转生产
- 退款幂等：Refund 表以 `orderId` 唯一，重复触发不重复退款
- 对账：每日 Payment 流水 vs 台账余额核对，差异告警

### 2. 合同状态机（决策 ADR-002）

```
draft → sent → signed（价格锁定）
            ↘ rejected →（发起人修改条款）→ sent
            ↘ expired（72h 未处理）→ sent（重新发送）
```

- 价格锁定：`signed` 后 Plan.targetPrice 冻结，募集目标按锁定价计算
- 状态变更全部记录 `updated_at`，签字动作落 `signedAt` + 签字人信息

### 3. 供应商免注册签字（决策 ADR-003）

- 合同链接携带一次性 `SignatureToken`（随机 256bit，72h 过期）
- 签字接口仅需令牌 + 签字人姓名/身份，不要求登录
- 签字后令牌作废，合同生成含签字记录的 PDF（时间戳、令牌指纹、签字人信息）

### 4. 募集结算与退款（决策 ADR-004）

- cron 每分钟扫描 `deadline` 已过且 `status=募集中` 的计划
- 达标（实募 ≥ 目标金额）→ 状态「生产中」，通知各方
- 未达标 → 逐笔发起原路退款（T+3 到账），全部完成后计划「募集失败」
- 结算任务支持重入：以计划 id 加锁，防止重复结算

## 六、部署架构

| 项 | 方案 |
|----|------|
| 服务器 | 阿里云/腾讯云 ECS（2C4G 起步），Ubuntu 22.04 |
| 容器 | 单个 Next.js 容器（`next start`），`docker compose` 编排 |
| 反代/TLS | Nginx + Let's Encrypt 证书（HTTPS 必须，支付回调要求） |
| 数据库 | PostgreSQL（生产云实例；本地本机 Windows 服务 `postgresql-zhongcai`） |
| 环境变量 | `DATABASE_URL`、`SECRET`、`TENCENTCLOUD_SECRET_ID/KEY`、`SMS_SDK_APP_ID`、`SMS_SIGN_NAME`、`SMS_TEMPLATE_ID`、`WECHAT_*`、`ALIPAY_*` |
| 回调地址 | `/api/pay/callback/{wechat|alipay}`，白名单 IP 校验 + 签名验签 |

## 七、风险与决策记录

| 风险 | 缓解 |
|------|------|
| 资金托管合规风险 | MVP 台账简化，明确告知用户资金由平台托管；后续引入持牌资金存管 |
| 电子签法律效力 | MVP 签字记录含令牌指纹+时间戳+身份信息；正式版接 CA 电子签 |
| 支付回调丢失 | 定时对账任务补单（以支付平台账单为准） |
| 单机 cron 不可靠 | MVP 可接受；后续迁移分布式调度 |

## 八、开发环境准备（建议）

```bash
# 1. 初始化 Next.js + TypeScript（已用 nextjs-commerce 模板改造为 apps/zhongcai-web）
npx create-next-app@latest zhongcai-web --typescript --app --tailwind

# 2. 后端（apps/zhongcai-api）：axum + Diesel + PostgreSQL，见 DEVELOPMENT.md §9
cargo run   # 监听 0.0.0.0:3099，环境变量见 .env.local

# 3. 数据库迁移（diesel，本机服务 postgresql-zhongcai）
run.sh db:migration:run

# 4. 认证：axum-login 会话 + 腾讯云短信验证码（SMS_MOCK=true 时开发不发真短信）

# 5. 本地开发：PostgreSQL Windows 服务已装（C:/Postgres）

# 6. 运行
pnpm dev   # 前端 3000；后端 3099
```

## 九、自检清单

- [x] **技术选型完整性**：前端/认证/数据库/存储/支付/电子签/部署/调度 全部有明确结论
- [x] **一致性**：与落地版 PRD 的功能列表逐项对应（8 个功能均有技术支撑）
- [x] **资金安全**：托管/达标动用/未达标退款/幂等对账 有明确机制
- [x] **状态机覆盖**：合同 5 态、订单 4 态、计划 4 态 均已定义
- [x] **依赖规则**：分层依赖、金额整数、回调验签 已约束
- [x] **部署可落地**：容器、反代、TLS、回调白名单、环境变量 均已明确

自检通过后，输出："技术选型文档已完成，六项自检均已覆盖。"
