# AGENTS.md

请使用中文回答。

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## 项目概览

Ideara 是一个开源个人 Excalidraw 白板工作区。v1 的核心路径是：

1. GitHub 登录。
2. 自动创建默认个人工作区。
3. 创建、切换、重命名、删除空的个人工作区。
4. 在当前工作区中创建个人白板。
5. 使用 Excalidraw 绘制。
6. 自动保存或手动保存。
7. 导出 PNG / SVG。
8. 在个人中心配置主题和强调色。

不要把它改成团队协作产品或营销站。

## 明确不要实现

除非用户明确重新设计范围，否则不要添加：

- Share / 分享链接。
- Shared with me。
- 评论。
- 协作者、成员邀请、团队权限。
- Activity tab 或复杂活动流。
- Upgrade、付费套餐、配额提示、billing。
- 实时多人协作。
- Supabase service role key 的前端使用。

## 技术栈

- Next.js App Router + TypeScript。
- Tailwind CSS v4。
- shadcn/ui。
- Drizzle ORM。
- Supabase Postgres。
- tRPC。
- Auth.js / NextAuth GitHub Provider。
- `@excalidraw/excalidraw`。
- `next-themes`。
- Vitest。

## 关键目录

```text
src/app/page.tsx
  未登录入口。

src/app/(app)/dashboard/page.tsx
  登录后的工作台。

src/app/(app)/boards/[boardId]/page.tsx
  白板编辑页。

src/app/(app)/account/page.tsx
  个人中心和主题设置。

src/components/boards/board-editor.tsx
  Excalidraw 编辑器、自动保存、手动保存、导出。

src/server/db/schema.ts
  Drizzle schema，包括 Auth.js adapter 表和业务表。

src/server/api/services.ts
  业务服务层。这里必须做 owner 校验。

src/server/api/routers/*
  tRPC routers。业务 mutation/query 通过 protected procedures。

src/lib/theme.ts
  主题模式和强调色常量。

src/lib/excalidraw-scene.ts
  Excalidraw scene JSON 解析边界。
```

## 架构约束

- 数据库客户端必须 lazy 初始化。不要在模块顶层直接创建数据库连接。
- `DATABASE_URL` 只能用于服务端代码。不要暴露到 `NEXT_PUBLIC_*`。
- 登录后的业务数据必须按 `ownerId` 过滤。
- tRPC 的业务接口默认使用 protected procedure。
- 业务服务层必须校验 `workspaceId` 属于当前 `ownerId`，尤其是创建白板、切换工作区和删除工作区。
- 删除工作区时，如果该工作区仍有白板，必须阻止删除；不要级联删除用户内容。
- 页面中不要绕过服务层直接写复杂数据库逻辑，除非只是非常小的只读组合。
- Excalidraw 必须在 client component 中动态加载，避免 SSR 问题。
- 保存白板场景时使用 Excalidraw 官方序列化工具，不要手写元素 JSON 拼接。
- 主题配置来源于 `userPreferences`，并同步到 `next-themes` 和 CSS variables。

## UI 约束

- UI 走现代、简洁、清爽的个人工具风格。
- 不要加营销式 hero 叙事到登录后的 app 内。
- 控件圆角保持克制，优先 8px 左右。
- 不要使用嵌套卡片堆叠。
- 不要添加渐变球、装饰光斑、过度插画。
- logo 使用 `public/ideara-logo.png`。
- 左侧栏顶部保留工作区切换器，用于创建、切换、重命名和删除空工作区。
- 右侧白板面板只保留 Board 信息、描述、标签、最近保存和导出入口。

## 常用命令

```bash
npm run dev
npm test
npm run lint
npm run build
npx drizzle-kit check --config drizzle.config.ts
```

## 数据库与迁移

- 初始迁移文件是 `drizzle/0000_initial.sql`。
- Supabase 中执行迁移前，确认目标数据库正确。
- 当前 schema 已对所有表启用 RLS。
- 应用层通过 Auth.js session 和 owner 校验控制业务数据访问。
- 不要在前端添加 Supabase client 直接访问业务表。

## 环境变量

参考 `.env.example`。

必需变量：

```text
DATABASE_URL
AUTH_SECRET
NEXTAUTH_SECRET
AUTH_GITHUB_ID
AUTH_GITHUB_SECRET
NEXTAUTH_URL
```

本地 OAuth callback：

```text
http://localhost:3000/api/auth/callback/github
```

线上 OAuth callback：

```text
https://你的域名/api/auth/callback/github
```

## 验证要求

完成修改前至少运行：

```bash
npm run lint
npm run build
```

如果改到了 `src/lib/*`、服务层、schema 或保存逻辑，也运行：

```bash
npm test
npx drizzle-kit check --config drizzle.config.ts
```

如果启动了 dev server，说明实际端口。若 `3000` 被占用，Next 会自动换端口。

## 协作注意

- 不要回滚用户或其他 agent 的无关改动。
- 不要删除用户提供的 logo 文件。
- 不要提交 `.env.local`、数据库密码、OAuth secret 或任何密钥。
- 遇到 Vercel/Supabase 连接器不可用时，先完成本地可验证部分，并明确记录部署阻塞项。
