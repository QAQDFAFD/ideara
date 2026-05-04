# Ideara

## 中文

Ideara 是一个开源的个人 Excalidraw 白板工作区。它专注于“登录后管理个人工作区、创建白板、绘制、自动保存、手动保存、导出、配置个人主题”这一条清晰路径，不包含分享、评论、团队协作、付费升级或实时多人白板。

### 功能范围

- GitHub 登录鉴权。
- 自动创建默认个人工作区。
- 创建、切换、重命名和删除空的个人工作区。
- 在当前工作区中创建、查看、编辑和删除个人白板。
- 使用 `@excalidraw/excalidraw` 绘制白板。
- 使用 Excalidraw 官方序列化工具保存白板场景数据。
- 支持防抖自动保存和手动保存。
- 支持导出 PNG / SVG。
- 个人中心展示 GitHub 账号信息。
- 支持主题模式：`system` / `light` / `dark`。
- 支持强调色：`violet` / `blue` / `pink` / `cyan`。

### 明确不包含

- 不做 Share / 分享链接。
- 不做 Shared with me。
- 不做评论、协作者、成员邀请。
- 不做 Activity tab 或复杂操作时间线。
- 不做 Upgrade、套餐、计费、配额提示。
- 不做实时多人协作。

这些能力未来可以单独设计，但不属于 v1。

### 技术栈

- Next.js App Router + TypeScript
- Tailwind CSS v4
- shadcn/ui
- Drizzle ORM
- Supabase Postgres
- tRPC
- Auth.js / NextAuth GitHub Provider
- `@excalidraw/excalidraw`
- `next-themes`
- Vitest

### 目录结构

```text
src/app
  page.tsx                         未登录入口页
  (app)/dashboard/page.tsx         登录后的工作台
  (app)/boards/[boardId]/page.tsx  白板编辑页
  (app)/account/page.tsx           个人中心与主题配置
  api/auth/[...nextauth]/route.ts  Auth.js API
  api/trpc/[trpc]/route.ts         tRPC API

src/components
  app/                             应用外壳、侧栏、顶栏、用户菜单
  boards/                          白板列表、新建白板按钮、Excalidraw 编辑器
  account/                         个人中心设置组件
  brand/                           Ideara 品牌组件
  providers/                       Session、tRPC、Theme、Accent providers
  ui/                              shadcn/ui 组件

src/server
  auth/                            Auth.js 配置和 session helper
  db/                              Drizzle schema 和 lazy DB getter
  api/                             tRPC root、routers、业务服务

src/lib
  excalidraw-scene.ts              Excalidraw 场景 JSON 解析
  theme.ts                         主题偏好常量和规范化逻辑

drizzle
  0000_initial.sql                 初始数据库迁移 SQL
```

### 环境变量

复制 `.env.example` 为 `.env.local`：

```bash
cp .env.example .env.local
```

填写以下变量：

```bash
DATABASE_URL="postgres://postgres:[PASSWORD]@[HOST]:5432/postgres"
AUTH_SECRET="replace-with-a-long-random-secret"
NEXTAUTH_SECRET="replace-with-the-same-value-as-auth-secret"
AUTH_GITHUB_ID="github-oauth-client-id"
AUTH_GITHUB_SECRET="github-oauth-client-secret"
NEXTAUTH_URL="http://localhost:3000"
```

说明：

- `DATABASE_URL` 只允许服务端使用，不要添加 `NEXT_PUBLIC_` 前缀。
- `AUTH_SECRET` 和 `NEXTAUTH_SECRET` 可以使用同一个强随机值。
- 本地 GitHub OAuth callback 通常为：

```text
http://localhost:3000/api/auth/callback/github
```

- Vercel 部署后还需要在 GitHub OAuth App 中追加线上 callback：

```text
https://你的域名/api/auth/callback/github
```

### 数据库初始化

在 Supabase Postgres 中执行：

```sql
-- 使用 drizzle/0000_initial.sql
```

也可以把 `drizzle/0000_initial.sql` 的内容复制到 Supabase SQL Editor 运行。

迁移内容包含：

- Auth.js adapter 表：`users`、`accounts`、`sessions`、`verificationTokens`
- 业务表：`workspaces`、`boards`、`userPreferences`
- 常用索引
- 所有表启用 RLS

当前应用通过服务端 Auth.js session 和业务服务层做 owner 校验，不从前端直接访问 Supabase Data API，也不暴露 service role key。

### 本地开发

安装依赖：

```bash
npm install
```

启动开发服务：

```bash
npm run dev
```

常用命令：

```bash
npm test
npm run lint
npm run build
npx drizzle-kit check --config drizzle.config.ts
```

### 部署到 Vercel

部署前确认：

- Supabase 数据库已创建。
- `drizzle/0000_initial.sql` 已执行。
- GitHub OAuth App 已创建。
- Vercel 环境变量已配置：
  - `DATABASE_URL`
  - `AUTH_SECRET`
  - `NEXTAUTH_SECRET`
  - `AUTH_GITHUB_ID`
  - `AUTH_GITHUB_SECRET`
  - `NEXTAUTH_URL`
- `NEXTAUTH_URL` 使用线上域名，例如：

```text
https://ideara.vercel.app
```

部署后验证：

1. 打开首页。
2. 点击 GitHub 登录。
3. 进入 dashboard。
4. 创建白板。
5. 绘制内容。
6. 等待自动保存或点击 Save。
7. 刷新页面确认白板恢复。
8. 打开个人中心切换主题和强调色。

### 设计原则

- 第一屏展示真实工具体验，而不是营销页。
- UI 保持现代、简洁、清爽。
- 白板编辑器是产品核心，不围绕分享或团队协作设计。
- 代码尽量保持模块边界清晰：UI、服务层、数据库、API 各自负责自己的事情。
- 数据安全默认保守：所有业务数据都通过服务端 owner 校验。

---

## English

Ideara is an open-source personal Excalidraw whiteboard workspace. It focuses on a clear v1 workflow: sign in, manage personal workspaces, create boards, draw, auto-save, manually save, export, and configure personal appearance preferences. It intentionally avoids sharing, comments, team collaboration, billing, upgrade flows, and realtime multiplayer.

### Feature Scope

- GitHub authentication.
- Automatic default personal workspace creation.
- Create, switch, rename, and delete empty personal workspaces.
- Create, view, edit, and delete personal boards in the current workspace.
- Draw with `@excalidraw/excalidraw`.
- Persist board scenes with Excalidraw's official serialization utilities.
- Debounced auto-save and explicit manual save.
- Export PNG / SVG.
- Personal center with GitHub account information.
- Theme modes: `system` / `light` / `dark`.
- Accent colors: `violet` / `blue` / `pink` / `cyan`.

### Explicitly Out Of Scope

- No Share / public sharing links.
- No Shared with me.
- No comments, collaborators, or member invitations.
- No Activity tab or complex activity timeline.
- No Upgrade, plans, billing, or quota prompts.
- No realtime multiplayer collaboration.

These capabilities can be designed later, but they are not part of v1.

### Tech Stack

- Next.js App Router + TypeScript
- Tailwind CSS v4
- shadcn/ui
- Drizzle ORM
- Supabase Postgres
- tRPC
- Auth.js / NextAuth GitHub Provider
- `@excalidraw/excalidraw`
- `next-themes`
- Vitest

### Project Structure

```text
src/app
  page.tsx                         Public entry page
  (app)/dashboard/page.tsx         Authenticated dashboard
  (app)/boards/[boardId]/page.tsx  Board editor route
  (app)/account/page.tsx           Personal center and theme settings
  api/auth/[...nextauth]/route.ts  Auth.js API
  api/trpc/[trpc]/route.ts         tRPC API

src/components
  app/                             App shell, sidebar, top bar, user menu
  boards/                          Board list, create button, Excalidraw editor
  account/                         Account settings components
  brand/                           Ideara brand components
  providers/                       Session, tRPC, Theme, Accent providers
  ui/                              shadcn/ui components

src/server
  auth/                            Auth.js config and session helpers
  db/                              Drizzle schema and lazy DB getter
  api/                             tRPC root, routers, business services

src/lib
  excalidraw-scene.ts              Excalidraw scene JSON parsing
  theme.ts                         Theme preference constants and normalization

drizzle
  0000_initial.sql                 Initial database migration SQL
```

### Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill the following variables:

```bash
DATABASE_URL="postgres://postgres:[PASSWORD]@[HOST]:5432/postgres"
AUTH_SECRET="replace-with-a-long-random-secret"
NEXTAUTH_SECRET="replace-with-the-same-value-as-auth-secret"
AUTH_GITHUB_ID="github-oauth-client-id"
AUTH_GITHUB_SECRET="github-oauth-client-secret"
NEXTAUTH_URL="http://localhost:3000"
```

Notes:

- `DATABASE_URL` is server-only. Do not prefix it with `NEXT_PUBLIC_`.
- `AUTH_SECRET` and `NEXTAUTH_SECRET` can use the same strong random value.
- The local GitHub OAuth callback is usually:

```text
http://localhost:3000/api/auth/callback/github
```

- After deploying to Vercel, add the production callback to your GitHub OAuth App:

```text
https://your-domain/api/auth/callback/github
```

### Database Setup

Run the SQL in `drizzle/0000_initial.sql` against your Supabase Postgres database.

The migration includes:

- Auth.js adapter tables: `users`, `accounts`, `sessions`, `verificationTokens`
- Product tables: `workspaces`, `boards`, `userPreferences`
- Common indexes
- RLS enabled on every table

The application authorizes business data through server-side Auth.js sessions and owner checks in the service layer. It does not expose Supabase Data API access from the frontend and does not expose a service role key.

### Local Development

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

Useful commands:

```bash
npm test
npm run lint
npm run build
npx drizzle-kit check --config drizzle.config.ts
```

### Deploying To Vercel

Before deployment, make sure:

- Supabase database is created.
- `drizzle/0000_initial.sql` has been applied.
- GitHub OAuth App is created.
- Vercel environment variables are configured:
  - `DATABASE_URL`
  - `AUTH_SECRET`
  - `NEXTAUTH_SECRET`
  - `AUTH_GITHUB_ID`
  - `AUTH_GITHUB_SECRET`
  - `NEXTAUTH_URL`
- `NEXTAUTH_URL` uses the production domain, for example:

```text
https://ideara.vercel.app
```

Post-deploy verification:

1. Open the homepage.
2. Sign in with GitHub.
3. Enter the dashboard.
4. Create a board.
5. Draw on the canvas.
6. Wait for auto-save or click Save.
7. Refresh and confirm the scene is restored.
8. Open the personal center and change theme/accent color.

### Design Principles

- The first screen should show a real tool experience, not a marketing shell.
- Keep the UI modern, clean, and focused.
- The board editor is the product center; the app is not designed around sharing or teams.
- Keep code boundaries clear: UI, service layer, database, and API should each own their responsibilities.
- Prefer conservative data access: all business data must pass server-side owner checks.
