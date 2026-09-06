# DEVELOPMENT.md — Harness Engineering 使用指南

> 本文档说明如何在 huatu 项目中使用 **Harness Engineering**（基于
> [PIGU-PPPgu/harness-skill-v2](https://github.com/PIGU-PPPgu/harness-skill-v2)，v2.2.0）
> 并配合 **prd-writer** 技能（[Panix22/prd-writer-skill](https://github.com/Panix22/prd-writer-skill)）。
> 核心理念：**"Humans steer. Agents execute."** —— 把仓库改造成 AI agent 友好环境。

---

## 目录

1. [安装与初始化](#1-安装与初始化)
2. [命令参考](#2-命令参考)
3. [prd-writer 技能（PRD 编写）](#3-prd-writer-技能prd-编写)
4. [PRD → 执行计划 整合](#4-prd--执行计划-整合)
5. [标准工作流](#5-标准工作流)
6. [多 Agent 并行协议](#6-多-agent-并行协议)
7. [常见问题（FAQ）](#7-常见问题faq)

---

## 1. 安装与初始化

### 1.1 本项目的安装位置（已安装）

| 组件 | 路径 | 说明 |
|------|------|------|
| Windows 启动器 | `.tools/harness/bin/harness.cmd` | 日常使用入口（推荐） |
| Python 分发器 | `.tools/harness/bin/harness.py` | 镜像官方 bash CLI 的 14 个子命令 |
| 官方 Python 模块 | `.tools/harness/lib/harness/` | `harness_runtime.py` / `harness_check.py` / `agent_loop.py` / `checks/` |
| Python 运行时 | `.tools/python/` | Python 3.12.8 embeddable（含 `python3.exe` 别名） |
| 官方源码克隆 | `harness-skill-v2/` | 上游仓库，含 bash 版 CLI 与文档 |

> **注意**：本机 schannel TLS 损坏，GitHub 直连失败。安装时通过
> `git -c http.sslBackend=openssl -c http.proxy=http://127.0.0.1:7897 clone ...`
> 完成克隆；Python 由 Node 下载。重新安装上游最新版时请参考此方式。

### 1.2 使用入口

Windows PowerShell / CMD 中调用（`harness.cmd` 已内置 Python PATH 与 UTF-8 环境）：

```powershell
# 全路径调用（当前沙箱下 PATH 未注册）
D:\code\huatu\.tools\harness\bin\harness.cmd <命令> [参数]

# 可选：把 bin 目录加入用户 PATH，之后直接 `harness ...` 即可
setx PATH "%PATH%;D:\code\huatu\.tools\harness\bin"
```

> 注意：`.tools/python` 为 embeddable 版，仅含标准库；harness 全部模块只依赖标准库，够用。
> 若未来需要 pip 安装依赖，请另行安装完整版 Python。

### 1.3 初始化项目（已执行）

```bash
harness init
```

生成结构：

```
huatu/
├── CLAUDE.md                     ← Claude Code 自动读取的入口文件
├── AGENTS.md                     ← Codex / 其他 agent 的入口文件
└── .harness/
    ├── config.json               ← 项目配置（本项目检测为 generic）
    ├── logs/                     ← agent / daemon 日志
    └── docs/
        ├── README.md
        ├── architecture/overview.md   ← 系统架构（待填写）
        ├── product/requirements.md    ← 产品需求（待填写）
        ├── quality/standards.md       ← 质量标准（含测试/lint 命令）
        ├── security/guidelines.md     ← 安全规范
        └── plans/
            ├── active/                ← 执行计划（JSON + 任务状态机）
            └── completed/             ← 已完成计划归档
```

初始化后请填写关键文档（架构、需求、约束），agent 才能真正理解仓库。

---

## 2. 命令参考

### 初始化

```bash
harness init
```

自动检测项目类型（Next.js / Node / Python / Go / Rust / generic），生成对应文档骨架与质量标准。

### 执行计划（Planning）

```bash
# 创建计划
harness plan create "实现用户认证" "添加 JWT 认证，保护 API 接口"
# → ✓ Created execution plan: EP-20260816-182923

# 添加任务（可选：指定依赖，逗号分隔任务 ID）
harness plan task add EP-20260816-182923 "设计数据库 schema" "users 表，tokens 表"
# → ✓ Added task: EP-20260816-182923-T001

harness plan task add EP-20260816-182923 "实现 JWT 签发" "登录接口" EP-20260816-182923-T001
# → T002（依赖 T001 完成后才可认领）

# 查看计划
harness plan list
# → Active plans:
#   EP-20260816-182923  [0/2]  实现用户认证

# 从落地版 PRD 导入功能列表生成计划（prd-writer 集成，见第 4 节）
harness plan from-prd docs/prd/xxx.md --title "项目 MVP"
```

### 质量检查（Quality）

```bash
harness check                    # lint + typecheck + test + 文档完整性
harness check --only test        # 只跑测试
harness check --only lint        # 只跑 lint
harness check --skip lint test   # 跳过指定项
harness check --json             # JSON 输出（适合 CI）
```

`harness check` 失败时 exit 1，可直接卡住 PR 合并。

### Agent Readability 审计

```bash
harness audit            # 完整评分（0-100）
harness audit --score    # 只输出分数
```

示例（本项目初始化后）：

```
  ✓ Architecture documentation          +20
  ✓ Principles / quality standards      +15
  ✓ AGENTS.md                           +10
  ✓ CLAUDE.md                           +5
  ✓ Active execution plans              +15
  ✗ Test directory                        0/20
  ✗ Linter configuration                  0/10
  ✗ CI/CD workflows                       0/5

  Agent Readability Score: [█████████████░░░░░░░] 65/100
  ⚠ Good — some improvements recommended
```

评分 ≥ 80 为 "Excellent"（audit exit 0）；60-79 为 "Good"（exit 1）。

### 代码卫生

```bash
harness garden                # 文档过期检查（90 天）+ 代码重复检测
harness garden --docs-only    # 只检查文档
harness garden --code-only    # 只检查代码

harness golden-rules          # 代码模式检查（重复工具函数、未验证 API、魔法数字）
```

### Agent 主循环（需要 API Key）

```bash
harness run [plan_id]         # 认领并执行计划中可用的下一个任务
```

需要环境变量 `ANTHROPIC_API_KEY`（当前 `agent_loop.py` 的 AI 调用部分仍是 TODO 占位，
实际执行任务请使用 Claude Code / Codex，harness 只负责协调状态）。

### 日志

```bash
harness logs                  # 查看最近日志
harness logs --follow         # 实时跟踪
```

### 其他

```bash
harness version               # 版本号（v2.2.0）
harness help                  # 帮助
```

---

## 3. prd-writer 技能（PRD 编写）

> 一个「会带你聊」的写 PRD 技能：从用户 / 业务 / 技术三个视角访谈，先对齐一版
> 精简**概念 PRD**，冻结范围后再产出可直接落地的**中文落地版 PRD** —— 流程、状态、
> 字段、文案、异常一应俱全，不留「待定 / TBD」类占位。

### 3.1 安装位置（已安装）

| 组件 | 路径 | 说明 |
|------|------|------|
| Skill 主体 | `.dsh/skills/prd-writer/SKILL.md` | 项目级 skill（DSH 最高优先级目录） |
| PRD 模板 | `.dsh/skills/prd-writer/references/prd-template.md` | 落地版 PRD 模板 |
| 模板副本 | `.harness/templates/prd-template.md` | 同步到 harness 文档体系 |
| 上游克隆 | `prd-writer-skill/` | 官方仓库（含 README） |

> DSH 的 skill 发现机制：项目根目录 `.dsh/skills/`（rank 100，最高优先级）下每个
> 含 `SKILL.md` 的目录即一个 skill。官方 `npx skills add` 一行安装也可用，但当前
> 环境 Git 直连受限，采用克隆 + 复制到 `.dsh/skills/` 的方式，效果等同。

### 3.2 使用方式

直接对 AI 助手描述产品想法，技能会自动介入并引导分阶段流程：

```
/prd-writer
# 或直接说「帮我写个 PRD」「整理一下这个功能的需求文档」
```

四阶段流程：

1. **Phase 1 访谈**：从用户 / 业务 / 技术 / 页面结构四个视角提问（每轮 ≤ 3 个问题）
2. **Phase 2 概念 PRD 对齐**：输出 ≤ 200 字的精简概念稿，确认方向
3. **Phase 3 范围冻结**：逐项确认目标用户 / 核心功能 / 平台 / 页面结构 / 不做项
4. **Phase 4 落地版 PRD**：按 `references/prd-template.md` 结构产出完整 PRD
   （含用户流程、状态机、字段规范、文案规范、异常处理，过六项自检清单）

### 3.3 产出归档

落地版 PRD 建议保存到 `docs/prd/` 目录（参考示例 `docs/prd-example.md`），
并把需求摘要同步到 `.harness/docs/product/requirements.md` —— 这正好补上
`harness audit` 因 TODO 占位符扣掉的分数。

---

## 4. PRD → 执行计划 整合

**这是 prd-writer 与 harness 的核心结合点**：落地版 PRD 的「三、功能列表」表格
（模块 | 功能名称 | 功能说明 | 优先级）可直接导入为 harness 执行计划任务。

### 4.1 一条命令导入

```bash
harness plan from-prd docs/prd/xxx.md --title "项目 MVP" [--desc "描述"]
```

效果：

```
✓ Created execution plan: EP-20260816-184038
✓ Imported 6 feature(s) from prd-example.md
  Plan: EP-20260816-184038  (喝水打卡小程序 MVP)
  Tasks:
    - P0 记录 | 一键记录饮水
    - P1 记录 | 手动编辑记录
    - P0 目标 | 每日目标设置
    ...
```

导入规则：

- 每个功能行 → 一个任务（ID: `<plan>-T00N`），描述自动带 `[模块]` 前缀
- 排序：按表格顺序；优先级 P0 / P1 / P2
- **依赖策略**：P1 自动依赖同模块的全部 P0，P2 依赖同模块的全部 P0+P1
  （跨模块不设依赖，避免过度耦合）

### 4.2 实现细节

- 桥接脚本：`.tools/harness/bin/prd2plan.py`（纯标准库，解析 markdown 表格
  `## 三、功能列表` 章节）
- 注册为 `harness.py` 的扩展子命令 `plan from-prd`（非官方命令，v2.2.0 之上新增）
- 无功能列表时脚本会报错提示，不会生成空计划

### 4.3 完整配合流程

```
1. /prd-writer 访谈 → 概念 PRD 对齐 → 范围冻结
        ↓
2. 落地版 PRD 输出（含功能列表表格）
        ↓
3. 保存到 docs/prd/，摘要同步到 .harness/docs/product/requirements.md
        ↓
4. harness plan from-prd docs/prd/xxx.md     ← 功能列表 → 执行计划
        ↓
5. claude / codex 认领任务、写代码（依赖满足才可认领）
        ↓
6. harness check && harness audit            ← 机械化验收
```

---

## 5. 标准工作流

```
1. harness init              生成文档骨架
        ↓
2. 填写文档                 描述架构、需求、约束
        ↓
3. harness plan create       创建执行计划
   harness plan task add     拆分任务，设置依赖关系
        ↓
4. claude / codex            Agent 读文档、认领任务、写代码、开 PR
        ↓
5. harness check             验收（lint + test + 文档完整性）
   harness audit             检查 agent readability 评分
        ↓
6. 人类 review 并合并
```

---

## 6. 多 Agent 并行协议

`CLAUDE.md` / `AGENTS.md` 内置多 agent 协调协议：多个 Claude Code / Codex 实例可同时在
同一仓库工作，通过 `plan` JSON 协调，无需中央调度器。

**协议（每个 agent 严格遵守）：**

1. 读 `.harness/docs/plans/active/` 找到当前计划
2. 找一个 `status == "pending"` 且所有依赖都是 `"done"` 的任务
3. **立即认领**：先把 `status` 改为 `"in_progress"`，再开始写代码（防止抢任务）
4. 在分支 `harness/<plan-id>-<task-id>` 上工作
5. 完成后：`status = "done"`，记录 `pr_url`
6. 回到第 2 步

**没有可认领任务时**：要么所有 pending 任务都有未完成依赖，要么已被其他 agent 认领。
停下来向人类汇报，不要硬抢。

---

## 7. 常见问题（FAQ）

### Q1: 本机 GitHub 直连失败（SEC_E_NO_CREDENTIALS）怎么办？

本机 schannel TLS 层损坏，git/curl 直连均失败。绕过方式：

```bash
# git 走代理 + OpenSSL 后端
git -c http.sslBackend=openssl -c http.proxy=http://127.0.0.1:7897 clone <repo>

# 通用下载走 Node（OpenSSL TLS 可用），脚本示例见 .tools 历史文件
node -e "require('https').get('<url>', r => r.pipe(require('fs').createWriteStream('out')))"
```

### Q2: 为什么用 harness.py 而不是官方 bash CLI？

官方 CLI 是 bash 脚本，依赖 Git Bash（MSYS2）。本机沙箱禁止创建信号管道，bash 无法启动
（Win32 error 5）。`harness.py` 是对官方 bash CLI 的逐命令移植，行为一致；在普通终端里
也可直接跑 bash 版（`harness-skill-v2/harness`）。

### Q3: 中文输出乱码 / UnicodeEncodeError？

`harness.cmd` 已内置 `PYTHONUTF8=1` 与 `PYTHONIOENCODING=utf-8`。若直接在 PowerShell
中跑 `python harness.py`，请先设置这两个环境变量。

### Q4: audit 分数低怎么办？

按 audit 输出逐项补齐即可：建 `tests/` 目录、加 linter 配置（`.eslintrc.js` /
`pyproject.toml` 等）、加 `.github/workflows/` CI、并填写文档中的 TODO 占位符。

### Q5: 如何升级 harness？

```bash
# 拉取上游最新代码（用 Q1 的方式），重新执行安装流程：
#   1. 更新 harness-skill-v2 克隆
#   2. 重新复制 src/ 到 .tools/harness/lib/harness/
#   3. 同步 harness.py 的命令映射（如有新增命令）
```

### Q6: prd-writer 与 harness 怎么分工？

prd-writer 负责**想清楚做什么**（访谈 → 概念 PRD → 范围冻结 → 落地 PRD），
harness 负责**管理怎么做**（执行计划、任务状态机、机械化验收）。
衔接点就是 `harness plan from-prd`：落地 PRD 的功能列表一键变成执行计划任务。

### Q7: 想重新安装 prd-writer 到别的项目？

复制 `.dsh/skills/prd-writer/` 到目标项目的 `.dsh/skills/` 下即可；
或按官方方式在目标项目执行 `npx skills add https://github.com/Panix22/prd-writer-skill`。

---

## 8. 项目规范与军规（数据驱动 + 工程纪律）

> 本节为众采平台项目约定，所有 agent 与人类协作时共同遵守。

### 8.1 数据驱动铁律（军规）

1. **全站展示数据一律 Excel 驱动**：计划/订单/合同/用户/后台统计统一来自
   `apps/zhongcai-web/public/data/众采配置.xlsx`，禁止在页面/组件里硬编码业务数据（mock 常量仅允许出现在 xlsx 生成脚本中）。
2. **数据解析唯一收敛点**：客户端 `lib/site-data.ts`（解析 + 类型），禁止各页面各自 fetch/parse。
3. **改 Excel 即生效**：客户端页面用 `lib/use-site-data.ts`（3s 轮询，内容变化才 setState），产品库页是参照范本。
4. **接入真实后端 = 替换数据层**：`loadSiteData()` 内部换成 API 调用即可，页面零改动。
5. **金额一律用"分"（cents）整数**存储与计算，展示层才格式化；避免浮点误差。

### 8.2 工程规范

6. **新增业务页面先想数据从哪来**：能从 Excel 配置出的，不允许从零写死。
7. **TypeScript 严格模式**：`tsc --noEmit` 必须 0 错误才能算完成；类型定义放 `lib/types.ts`。
8. **路由规范**：前台 `(store)` / 后台 `(admin)`；计划详情走模态框（`project-detail-context`），不再建 `[id]` 路由页。
9. **组件规范**：客户端交互组件加 `"use client"`；服务端组件不引入客户端 hook。
10. **UI 一致性**：沿用单主色 emerald、渐变胶囊（`gradient-bg`）、shadcn 柔和状态胶囊、骨架屏（`components/skeletons.tsx`）。

### 8.3 流程军规

11. **认领任务先改状态**：harness 计划里 `status → in_progress` 再写代码（多 agent 防抢）。
12. **提交前自检**：`tsc --noEmit` → `harness check` → 浏览器验证关键页。
13. **破坏性 git 操作禁止**：不 `push --force`、不 `reset --hard`；远端更新用 `git fetch` + 对照，不盲目覆盖。
14. **敏感信息不入库**：token/密码/代理地址不进 git；`.npmrc` 里的本地路径属环境配置，改动时同步更新本文档。
15. **环境坑写下来**：踩过的坑必须记入 `SESSION_SUMMARY.md`（环境信息节）+ 本机项目记忆，供下个会话复用。

## 9. 后端开发规范与军规（Rust + Axum + PostgreSQL）

> 后端工程位于 `apps/zhongcai-api`（基于 [axum-starter](references/axum-starter) 模板改造，
> SQLite → PostgreSQL 迁移已完成）。所有后端改动遵守本节约定。

### 9.1 技术栈与架构铁律

1. **技术栈固定**：Rust（edition 2024）+ Axum 0.8 + tokio + Diesel 2.3（`postgres` 特性）+ axum-login 0.14（会话认证，tower-sessions 经 `axum_login::tower_sessions` re-export，避免版本双轨）+ hmac/sha2/hex（腾讯云短信 TC3-HMAC-SHA256 签名）。不引入模板之外的 Web 框架。
2. **分层架构**：`Controller → Service → Repository` 严格单向依赖。Controller 只做参数提取与响应包装，Service 承载业务，Repository 只碰 Diesel。**禁止跨层调用**（Controller 不直接查库、Repository 不返回 HTTP 错误码）。
3. **数据库唯一来源**：PostgreSQL（本机 Windows 服务 `postgresql-zhongcai`，连接资料见 `docs/tech/postgres-setup.md`，该文档含密码、已 `.gitignore` 不入库）。业务库 `zhongcai`、测试库 `zhongcai_test`。
4. **认证模式**：axum-login 会话认证。`POST /auth/sms/send` 下发验证码（`SMS_MOCK=true` 时响应回显 `data.debugCode`），`POST /auth/sms/login` 校验验证码并自动注册新手机号，成功后下发 session cookie。handler 声明 `auth: AuthUser`（自定义 extractor，从 axum-login 注入的 session extension 读取）即鉴权，未登录自动 401。**注意**：axum-login 0.14 依赖 axum 0.7，与项目 axum 0.8 双轨并存，禁止直接使用其 `AuthSession`/`AuthUser` 提取器，一律用 `src/extractors/auth.rs` 的自实现版本。
5. **金额与 ID 规范**：金额一律"分"（整数）；主键 `users.id` 用应用生成的 UUID/TEXT（不依赖 DB 自增），业务表（如 attachments）可用 `SERIAL`。

### 9.2 工程规范

6. **模块结构**：新增业务模块在 `src/modules/<name>/` 下建 `{controller,service,repository,model,mod}.rs`，路由统一在 `mod.rs` 的 `router()` 注册；模型与 schema 命名遵循 `schemas/table.rs`（diesel `print_schema` 生成，禁手改）。
7. **配置收敛**：环境变量（`APP_ENV`/`SECRET`/`PORT`/`DATABASE_URL`/`TIMEOUT`/`CORS_ORIGINS`）只在 `src/config.rs` 读取，代码内不散落 `std::env` 调用；开发配置在 `apps/zhongcai-api/.env.local`（已 ignore）。
8. **错误处理**：统一走 `services/http_error.rs`（字符串错误码 → HTTP 状态映射），handler 不手写错误分支；响应统一 `services/http_response.rs` 格式。
9. **表结构变更**：一律新增 diesel migration（`migrations/<timestamp>_<name>/`，up + down 成对），修改后重新生成 schema，禁止直接改 `table.rs`。

### 9.3 流程军规

10. **完成标准**：`cargo build` + `cargo test` + `cargo clippy -- -D warnings` 全部 0 错误，才算完成；提交前必须全绿。
11. **集成测试**：`tests/` 下集成测试通过 `TEST_DATABASE_URL`（指向 `zhongcai_test`）连接，`TestApp::spawn()` 每次重置 schema，测试必须可重复执行。**注意**：本机仅 2GB 内存且测试库唯一，`cargo test` 需 `-j 1` 串行编译，且集成测试二进制逐个跑（`--test auth_test` 等），多个测试二进制并行执行会因并发 reset schema 触发 `pg_type` 唯一约束冲突。
12. **敏感信息**：`SECRET`、数据库密码只进 `.env.local`（已 ignore），禁止硬编码到代码；`.env.production/.staging` 同理不入库。
13. **命令约定**：日常开发用 `apps/zhongcai-api/watch.ps1` 热更新（`cargo watch -w src -x run`，改 src/ 自动重编译并重启，增量约 3-5s；依赖层已编译缓存，仅本项目包开 `opt-level=1`+增量），不裸敲长命令。
14. **本机环境**：Rust 工具链与缓存已迁移至 E 盘 —— `CARGO_HOME=E:\caches\rust\cargo`、`RUSTUP_HOME=E:\caches\rust\rustup`（cargo/rustc 在 `E:\caches\rust\cargo\bin`，不在 PATH，会话内手动加）；crates 走 rsproxy 国内镜像（`E:\caches\rust\cargo\config.toml`）。**libpq 链接**：链接库在 `C:\Postgres\Server\pgsql\lib`（pq-sys 经 pg_config 定位）；该目录下 `libpq.dll.a` 是手工生成的 mingw DLL 导入库（`C:\Postgres\Server\pgsql\bin\libpq.dll` 导出，210 个符号），**勿删**——若 `-lpq` 回落到静态库 `libpq.a`（内含 winpthreads）会与 mingw `libpthread.a` 符号冲突导致链接失败；编译/运行 PATH 必须含 `E:\msys64\ucrt64\bin`（gcc 子进程）与 `C:\Postgres\Server\pgsql\bin`（libpq.dll）。前端缓存同理在 E 盘：`pnpm` 全局在 `%APPDATA%\npm`（store-dir/cache-dir 已设为 `E:\caches\pnpm\store` / `E:\caches\pnpm\cache`），npm cache 在 `E:\caches\npm\cache`。
15. **改动同步**：后端新增环境变量/端口/路由时，同步更新 `docs/tech/*.md` 与本节，保证文档与代码一致。

---

*Generated by Harness Engineering v2.2.0 + prd-writer — "Humans steer. Agents execute."*
