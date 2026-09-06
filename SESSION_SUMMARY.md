# 会话交接总结 — 众采平台（zhongcai）

> 新会话开始后，先读本文件 + `DEVELOPMENT.md`（§8 数据驱动军规、§9 后端军规）即可恢复上下文。
> 最后更新于 2026-08-25（Session 7 进行中）。

---

## 0. 一句话现状

众采平台：前台/后台前端（Next.js 16）+ 后端（Rust axum + Diesel + PostgreSQL）骨架均已完成，
展示数据由 Excel 驱动。当前在做 **认证切换：axum-login（session）替换 JWT，接入腾讯云短信验证码登录**。

---

## 1. 环境关键信息（必读，坑很多）

> 项目实际路径 `E:\code\zhongcai`（monorepo：`apps/zhongcai-web` 前端、`apps/zhongcai-api` 后端）。
> 文档中出现的旧路径 `D:\code\huatu` 一律按此替换。

| 项 | 值/说明 |
|----|---------|
| 工作目录 | `E:\code\zhongcai` |
| 系统 | Windows，PowerShell（Trae 沙箱为 pwsh 7，每次调用是新进程，环境变量需每次设置） |
| Node | `C:\Program Files\nodejs\node.exe`；**不在 PATH**，需 `$env:PATH = "C:\Program Files\nodejs;" + $env:PATH` |
| pnpm | `%APPDATA%\npm\pnpm.cmd`；全局 store：`E:\caches\pnpm\store`、cache：`E:\caches\pnpm\cache` |
| git | `C:\Program Files\Git\bin\git.exe`；**不在 PATH** |
| 网络 | GitHub 直连失败（schannel TLS 损坏）；Clash 代理 `127.0.0.1:7890`，克隆/推送前 `Test-NetConnection 127.0.0.1 -Port 7890`，用 `$env:HTTPS_PROXY/HTTP_PROXY`（勿改 git config） |
| 镜像 | npm/pnpm registry `https://registry.npmmirror.com`；crates 走 rsproxy（`E:\caches\rust\cargo\config.toml`） |
| `.npmrc` 坑 | 根 `.npmrc` 写死旧 proxy 7897 与旧 cache `D:\code\huatu\.npm-cache`；`pnpm install` 前覆盖 `$env:npm_config_proxy=""; $env:npm_config_https_proxy=""; $env:npm_config_cache='E:\code\zhongcai\.npm-cache'` |
| Rust | `CARGO_HOME=E:\caches\rust\cargo`、`RUSTUP_HOME=E:\caches\rust\rustup`（cargo/rustc 在 `E:\caches\rust\cargo\bin`，需手动加 PATH）；工具链 `stable-x86_64-pc-windows-gnu`；libpq 在 `C:\Postgres\Server\pgsql\bin`（运行 exe 需加 PATH） |
| Python | `.tools\python\python.exe`（embeddable 3.12.8） |
| PostgreSQL | Windows 服务 `postgresql-zhongcai`（Auto 自启），127.0.0.1:5432；业务库 `zhongcai`、测试库 `zhongcai_test`；密码见 `docs/tech/postgres-setup.md`（已 gitignore） |
| 端口 | 前端 3000、后端 3099。`next dev` 提示端口占用：`Get-NetTCPConnection -State Listen -LocalPort 3000,3001` 查 PID 后 `Stop-Process` |
| 参考仓库 | 统一在 `E:\code\references`（axum-examples / axum-login-examples / axum-rest-api-sample / axum-starter / 原三个子模块） |
| 沙箱限制 | ① 禁 Node fork 子进程（`spawn EPERM`）→ 完整 `next build` 受限，但 `tsc --noEmit` + dev server 正常；② Git Bash / `cmd /c` 不可用，一律 PowerShell |

### 1.1 文件操作坑

| 坑 | 对策 |
|----|------|
| `[id]` 路径被当通配符 | 一律用 `-LiteralPath`；仍失效用 .NET `[System.IO.File]::Delete($path)` |
| `git diff > file` 生成 UTF-16 损坏补丁 | `git diff --no-color \| Out-File -Encoding utf8` |
| 中文乱码 | `$env:PYTHONUTF8='1'; $env:PYTHONIOENCODING='utf-8'`；读 JSON 用 `Get-Content -Encoding UTF8` |

---

## 2. 交付物清单

| 类型 | 路径 | 说明 |
|------|------|------|
| 落地版 PRD | `docs/prd/zhongcai-platform-prd.md` | 8 个功能，前台+后台拆分 |
| 技术选型 | `docs/tech/tech-selection.md` | Next.js 16 + Rust axum + PostgreSQL(Diesel) + 腾讯云短信 + axum-login |
| 开发指南+军规 | `DEVELOPMENT.md` | §8 数据驱动军规、§9 后端规范军规 |
| 前端 | `apps/zhongcai-web/` | Next.js 16 + React 19 + Tailwind 4 + TS + pnpm；展示数据 Excel 驱动 |
| 后端 | `apps/zhongcai-api/` | axum 0.8 + tokio + Diesel + PostgreSQL，监听 3099 |
| 认证 | 后端 auth 模块 | 正在从 JWT 切换为 axum-login（session）+ 腾讯云短信验证码 |
| harness 文档/配置 | `.harness/` | check 零警告；audit 65/100（待补测试/lint/CI） |

---

## 3. 前端骨架（`apps/zhongcai-web`）

```
app/
├── (store)/                     # 前台：首页 / projects(列表+详情+发起) / products(产品库) / contracts/[id] / me
└── (admin)/admin/               # 后台：仪表盘 / plans / orders / contracts / users / (auth)/login
```

- 数据层收敛点：`lib/site-data.ts`（解析 `public/data/众采配置.xlsx`）+ `lib/use-site-data.ts`（3s 轮询，变化才 setState）
- 产品库页：`lib/excel.ts` 解析 `产品库配置.xlsx`；生成脚本 `scripts/build-site-data.mjs`（`pnpm build:data`）
- 金额一律「分」存储（cents 整数），展示层 `formatMoney` 格式化
- 认证：`lib/api.ts` + `lib/auth-context.tsx`（JWT → 将改造为 session cookie + 短信登录）
- 验证：`npx tsc --noEmit` 0 错误；dev server 3000 正常

---

## 4. 后端骨架（`apps/zhongcai-api`）

- 技术栈：axum 0.8 + tokio + Diesel 2.3（r2d2）+ argon2 + utoipa-swagger-ui，监听 0.0.0.0:3099
- 分层：`Controller → Service → Repository` 严格单向；错误统一 `services/http_error.rs`，响应统一 `http_response.rs`
- 配置：`src/config.rs` 读环境变量（`APP_ENV/SECRET/PORT/DATABASE_URL/TIMEOUT/CORS_ORIGINS`），开发配置在 `.env.local`（已 ignore）
- 模块：`src/modules/{auth, user, attachment, health}`；schema 由 diesel `print_schema` 生成（禁手改）
- 命令：`run.sh`（dev/build/lint/test/db:migration:*），不裸敲长命令

---

## 5. 执行计划状态

### EP-20260817-162304「众采平台前端开发」[13/15] ★当前主计划
- T001-T013（骨架/前台/后台页面）已 done
- **T014「接入真实后端认证与数据层」**（改题：axum-login + 腾讯云短信登录，替换 Excel mock）pending ← 下一步
- T015 支付与电子签 pending（依赖 T014）

### EP-20260816-185145「众采平台（众筹联采平台）MVP」[0/8]
业务功能计划（发起联采计划/生成合同/供应商签字/加入计划/入仓代售/募集托管/失败退款/个人中心）全部 pending。

---

## 6. Session 变更记录（摘要）

| Session | 日期 | 要点 |
|---------|------|------|
| 1 | 08-16 | PRD → 技术选型 → 页面结构 → Next.js 骨架 |
| 2 | 08-23 | 产品库 MVP（Excel 驱动）+ git 管理（huacai / huatu 独立仓库） |
| 3 | 08-25 | 迁移到 monorepo `E:\code\zhongcai`；Excel 数据驱动改造开始 |
| 4 | 08-25 | 全站 Excel 数据驱动完成（mock-projects/api.ts 已删） |
| 5 | 08-25 | 杀旧 dev server；移除子模块；参考仓库收敛到 `E:\code\references` |
| 6 | 08-25 | PostgreSQL 安装（Windows 服务）；后端 axum 骨架；JWT 认证闭环 |
| 7 | 08-25 | **进行中**：认证切换 axum-login（session）+ 腾讯云短信验证码登录 |

---

## 7. 下一步建议

1. **完成短信验证码登录**（Session 7 当前任务）：axum-login 会话认证替换 JWT；`POST /auth/sms/send` + `/auth/sms/login`；腾讯云 SendSms（Mock 先行）
2. 前端登录页改手机号+验证码，后台显示 phone
3. 提交 Session 3-7 全部改动（均未 commit）
4. 数据层后续接真实 API（仅改 `lib/site-data.ts`）

---

## 8. 常用操作备忘

```powershell
# 前端安装/启动（覆盖 .npmrc 死代理与失效 cache）
$env:PATH="C:\Program Files\nodejs;"+$env:PATH
$env:npm_config_proxy=""; $env:npm_config_https_proxy=""
$env:npm_config_cache='E:\code\zhongcai\.npm-cache'
cd E:\code\zhongcai\apps\zhongcai-web
pnpm install / npx tsc --noEmit / pnpm dev      # 前端 3000

# 后端启动（debug exe + 环境变量注入）
$env:PATH = "C:\Postgres\Server\pgsql\bin;" + $env:PATH
$env:APP_ENV="local"; $env:SECRET="zhongcai-local-dev-secret-key-change-me-in-prod-8f3a2b"
$env:PORT="3099"; $env:DATABASE_URL="postgres://postgres:<pwd>@127.0.0.1:5432/zhongcai"
$env:CORS_ORIGINS="http://localhost:3000,http://localhost:3001"
& 'E:\code\zhongcai\apps\zhongcai-api\target\x86_64-pc-windows-gnu\debug\zhongcai-api.exe'

# git（先加 PATH）
$env:PATH="C:\Program Files\Git\bin;"+$env:PATH
```

---

## 9. 参考链接

- harness-skill-v2: https://github.com/PIGU-PPPgu/harness-skill-v2
- prd-writer-skill: https://github.com/Panix22/prd-writer-skill
- axum-login 示例: `E:\code\references\axum-login-examples`
- 腾讯云短信 SendSms: https://cloud.tencent.com/document/product/382/38778
