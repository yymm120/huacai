# 会话交接总结 — 众采平台（zhongcai / huatu 项目）

> 本文档用于跨会话续接。新会话开始后，先读本文件 + `DEVELOPMENT.md` + 两份执行计划 JSON，
> 即可完整恢复上下文。最后更新于 2026-08-23（Session 2 结束）。

---

## 0. 一句话现状

众采平台（众筹联采平台）已完成：**PRD → 技术选型 → 页面结构设计 → Next.js 前后台骨架搭建 → 开发任务细化**。
当前处于「骨架已就绪、数据层未接」阶段。下一步是**接入 Supabase 数据层**（开发计划 T014）。

---

## 1. 环境关键信息（必读，坑很多）

| 项 | 值/说明 |
|----|---------|
| 工作目录 | `D:\code\huatu` |
| 系统 | Windows，PowerShell 5.1（GBK 代码页 936） |
| 网络 | GitHub 直连失败（schannel TLS 损坏，`SEC_E_NO_CREDENTIALS`） |
| 代理 | 本机代理 `127.0.0.1:7897`（Clash） |
| 可用的克隆方式 | `git -c http.sslBackend=openssl -c http.proxy=http://127.0.0.1:7897 -c http.sslVerify=false clone <repo>` |
| 可用 TLS 下载 | Node（OpenSSL TLS 正常）；curl/git 默认 schannel 均不可用 |
| npm | 镜像 `registry.npmmirror.com`；**cache 必须指向 workspace 内**：`$env:npm_config_cache='D:\code\huatu\.npm-cache'` |
| pnpm | 可用；store 需指向 workspace 内：`pnpm install --store-dir D:\code\huatu\.pnpm-store` |
| Python | 无系统 Python；用 `.tools\python\python.exe`（embeddable 3.12.8，含 `python3.exe` 别名） |
| Git Bash | `C:\Users\12084\scoop\apps\git\current\bin\bash.exe`，**但在沙箱下无法启动**（信号管道被禁） |
| 沙箱限制 | ① 禁止 Node fork 子进程（`spawn EPERM`）→ `next build/dev` 无法在本会话完整运行，但 tsc/编译/首请求均通过；② 禁止写用户目录/注册表；③ 每次 pwsh 调用是新进程，环境变量需每次设置 |

---

## 2. 已安装的工具

### 2.1 harness-skill-v2（Harness Engineering CLI）— 已安装可用

| 组件 | 路径 |
|------|------|
| Windows 启动器 | `.tools/harness/bin/harness.cmd`（日常入口，已内置 UTF-8 环境） |
| Python 分发器 | `.tools/harness/bin/harness.py`（镜像官方 bash CLI，含扩展命令） |
| Python 模块 | `.tools/harness/lib/harness/`（已修复 JSON 中文：`ensure_ascii=False` + UTF-8） |
| Python 运行时 | `.tools/python/`（3.12.8 embeddable） |
| 上游克隆 | `harness-skill-v2/`（与 .tools 版本同步） |

**常用命令**（PowerShell）：
```powershell
$h='D:\code\huatu\.tools\harness\bin\harness.cmd'
& $h plan list
& $h plan create "标题" "描述"
& $h plan task add <plan_id> "任务标题" "描述" [依赖任务ID]
& $h plan from-prd <prd.md> --title "标题"   # 扩展：从 PRD 功能列表导入计划
& $h check / & $h audit / & $h garden
```
> 重要：`harness.cmd` 内部已设 `PYTHONUTF8=1`，中文正常。若直接用 python 调模块，需手动设 UTF-8 环境变量。

### 2.2 prd-writer skill — 已安装（DSH 原生 skill）

- 位置：`.dsh/skills/prd-writer/`（DSH 项目级技能目录，会话中已注册为 `prd-writer`）
- 内容：`SKILL.md` + `references/prd-template.md`
- 使用：对话中描述产品想法 → 技能自动引导四阶段（访谈→概念 PRD→范围冻结→落地 PRD）
- 模板副本：`.harness/templates/prd-template.md`
- 上游克隆：`prd-writer-skill/`

### 2.3 nextjs-commerce 模板 — 已克隆

- `nextjs-commerce-template/`（上游 `vercel/commerce`，仅作参考；已复制改造为 `apps/zhongcai-web`）

---

## 3. 已交付物清单

| 类型 | 路径 | 说明 |
|------|------|------|
| 落地版 PRD | `docs/prd/zhongcai-platform-prd.md` | 8 个功能，含页面结构（前台+后台拆分） |
| 技术选型 | `docs/tech/tech-selection.md` | Next.js 16 + Supabase(Auth/Postgres/Storage) + Prisma + 微信/支付宝 + 电子签简化 + Docker；4 条 ADR |
| 页面结构设计 | `docs/tech/page-structure.md` | 参考 Kickstarter/Makuake/vercel.store/next-admin/macrozheng 的适配设计 |
| 开发指南 | `DEVELOPMENT.md` | harness + prd-writer 完整使用指南（含 FAQ、PRD→计划整合） |
| 前端骨架 | `apps/zhongcai-web/` | Next.js 16.3.1 + React 19 + Tailwind 4 + TS + pnpm |
| harness 文档 | `.harness/docs/{architecture,product,quality}/` | 已填充（check 零警告） |
| harness 配置 | `.harness/config.json` | project_type: generic |

---

## 4. 前端骨架详情（`apps/zhongcai-web/`）

### 技术栈
Next.js 16.3.1（App Router）+ React 19.2 + Tailwind CSS 4 + TypeScript 5.8 + pnpm + Geist 字体 + Sonner toast + Heroicons + HeadlessUI。

### 路由结构
```
app/
├── (store)/                     # 众采前台（含顶部导航+页脚布局）
│   ├── page.tsx                 # 首页：精选Hero + 分类Tab + 项目卡片网格（参考Makuake）
│   ├── projects/page.tsx        # 项目列表页：搜索+筛选+排序+网格（参考vercel.store）
│   ├── projects/[id]/page.tsx   # 计划详情页：左详情+右sticky加入卡片（参考Kickstarter）
│   ├── projects/new/page.tsx    # 发起计划页：表单
│   ├── contracts/[id]/page.tsx  # 合同页：A4合同+状态横幅+发送链接+供应商签字
│   └── me/page.tsx              # 个人中心：Tab + 订单列表
└── (admin)/admin/               # 众采后台（侧边栏布局）
    ├── layout.tsx               # 侧边栏导航（仪表盘/计划/订单/合同/用户）
    ├── page.tsx                 # 仪表盘：统计卡片+趋势图+待办（参考macrozheng）
    ├── (auth)/login/page.tsx    # 独立登录页（不套侧边栏）
    ├── plans/page.tsx           # 计划管理（DataTable）
    ├── orders/page.tsx          # 订单管理
    ├── contracts/page.tsx       # 合同管理
    └── users/page.tsx           # 用户管理
```

### 复用组件
- `components/project/project-card.tsx` — ProjectCard（进度条/状态标签/人数/剩余天数）
- `components/admin/data-table.tsx` — 泛型 DataTable + StatusBadge
- `components/layout/{navbar,footer}.tsx`
- `lib/utils.ts` — cn/formatMoney/formatPercent
- `lib/mock-projects.ts` — 6 条 mock 项目数据（**待替换为 Supabase 查询**）

### 设计规范（已应用）
单主色（emerald 绿）、卡片 hover 上浮、状态色语义化、骨架屏待补、sonner toast。

### 验证状态
- ✅ `npx tsc --noEmit` 0 错误
- ✅ `next build` 编译成功（后续 spawn EPERM 为沙箱限制）
- ✅ dev server 首请求 200
- ⚠️ 完整 `pnpm dev`/`pnpm build` 需在正常终端运行（沙箱禁 fork 子进程）

---

## 5. 执行计划状态

### EP-20260816-185145「众采平台（众筹联采平台）MVP」[0/8]
业务功能计划（由 PRD 导入）：发起联采计划 / 生成合同 / 供应商签字 / 加入计划 / 入仓代售 / 募集托管 / 失败退款 / 个人中心。全部 pending。

### EP-20260817-162304「众采平台前端开发」[0/15] ★当前主计划
| 任务 | 依赖 | 状态 |
|------|------|------|
| T001 项目骨架搭建 | — | pending（**实际已完成**，未标记 done） |
| T002 前台导航与布局 | T001 | pending（已完成） |
| T003 项目卡片与进度条组件 | T001 | pending（已完成） |
| T004 前台首页 | T003 | pending（已完成） |
| T005 项目列表页 | T003 | pending（已完成） |
| T006 计划详情页 | T003 | pending（已完成） |
| T007 发起计划页 | T002 | pending（已完成） |
| T008 合同页 | T002 | pending（已完成） |
| T009 个人中心页 | T002 | pending（已完成） |
| T010 后台布局与登录页 | T001 | pending（已完成） |
| T011 后台仪表盘 | T010 | pending（已完成） |
| T012 后台数据表格组件 | T001 | pending（已完成） |
| T013 后台管理四页 | T012 | pending（已完成） |
| T014 接入 Supabase 数据层 | — | pending（**下一步**） |
| T015 接入支付与电子签 | T014 | pending（后续迭代） |

> 注意：T001-T013 骨架页面已实际写完，但状态仍是 pending。下个会话可先 `update_task_status` 标记 done，再认领 T014。

---

## 6. 下一步建议（按优先级）

1. **标记已完成任务**：把 EP-20260817-162304 的 T001-T013 标记 `done`（骨架已落地）。
2. **接入 Supabase 数据层（T014）**：
   - Supabase CLI 2.111.0 已下载但安装失败（scoop 里 supabase 显示 Install failed），可重装 `scoop install supabase`
   - 或直接用 Supabase 云项目 + `@supabase/supabase-js` + Prisma
   - 替换 `lib/mock-projects.ts` 为真实查询；实现手机号验证码登录
3. **补交互细节**：搜索防抖、分类 Tab 切换、列表页筛选状态入 URL、骨架屏 loading。
4. **项目类型修正**：`.harness/config.json` 目前是 `generic`；接入 package.json 后 `harness check` 会自动识别为 node 类型。
5. **CI 与 lint**：audit 目前 65/100（缺测试目录/linter/CI），后续补 Vitest + ESLint + GitHub Actions 跑 `harness check` 可冲 100。
6. **其他可选**：清理 `.npm-cache`/`.pnpm-store` 体积；删除 `nextjs-commerce-template` 参考克隆。

---

## 7. 常用操作备忘

```powershell
# 标记任务完成（用 python 直调需设 UTF-8）
$env:PYTHONUTF8='1'; $env:PYTHONIOENCODING='utf-8'
& 'D:\code\huatu\.tools\python\python.exe' -c "import sys; sys.path.insert(0,r'D:\code\huatu\.tools\harness\lib\harness'); from harness_runtime import *; rt=HarnessRuntime(); rt.update_task_status('EP-20260817-162304','EP-20260817-162304-T001',TaskStatus.DONE)"

# 安装前端依赖
$env:npm_config_cache='D:\code\huatu\.npm-cache'
cd D:\code\huatu\apps\zhongcai-web
pnpm install --store-dir D:\code\huatu\.pnpm-store

# 类型检查
npx tsc --noEmit

# 读计划 JSON（避免 GBK 乱码）
Get-Content -Encoding UTF8 .harness\docs\plans\active\EP-20260817-162304.json
```

---

## 8. 参考链接

- harness-skill-v2: https://github.com/PIGU-PPPgu/harness-skill-v2
- prd-writer-skill: https://github.com/Panix22/prd-writer-skill
- Next.js Commerce 模板: https://vercel.com/templates/next.js/nextjs-commerce（克隆自 github.com/vercel/commerce）
- 参考页面: Kickstarter 详情 / makuake 首页 / demo.vercel.store/search / next-admin-po / macrozheng-admin(admin/macro123)
