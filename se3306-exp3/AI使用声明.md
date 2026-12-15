# AI 使用声明

- 实验：实验三 Next.js 全栈博客站
- 项目：lab3-blog
- 技术栈：Next.js 16.5.1 App Router + TypeScript + Tailwind CSS + pnpm + React Query
- 声明人：本人
- 日期：2026-12-15

## 一、AI 使用范围

本实验使用 AI 辅助完成以下环节：

1. 环境与命令排错：`create-next-app` 创建项目时 `npx` 下载确认中断的问题；
2. 文件与路由结构核对：`app/layout.tsx` 与 `app/posts/layout.tsx` 的职责区分；
3. 代码草稿与机制解释：数据层、Server Actions、`useActionState`、React Query、`Suspense`、`loading.tsx`、`error.tsx` 的参考代码；
4. 指导书代码细节核对：如 `Comments` 默认导入、Next 16 `params` 为 Promise、`useActionState` 动作签名等；
5. 部署链路梳理：standalone 产物、静态资源拷贝、pm2 保活、防火墙端口、数据持久化与 Nginx 反代注意事项。

AI 未替代本人完成以下工作：本地运行、页面点击验证、错误复现、文件放置、构建与部署验证、最终代码取舍。

## 二、具体使用点与本人修改记录

### 1. 项目创建

- AI 用途：分析 `npx create-next-app@latest ... --yes` 卡在 `Ok to proceed? (y)` 的原因，给出修正命令。
- 本人修改/执行：
  - 改用 `npx -y create-next-app@latest lab3-blog --ts --tailwind --eslint --app`；
  - 执行 `pnpm install`；
  - 删除 `package-lock.json`，避免 npm 与 pnpm 锁文件并存；
  - 本地确认 Node 20+、项目可启动。

### 2. 任务二、任务三：布局与路由

- AI 用途：提供根布局 `app/layout.tsx` 与博客区子布局 `app/posts/layout.tsx` 的完整参考代码。
- 本人修改/核对：
  - 曾误将根布局代码放进 `app/posts/layout.tsx`，导致 `Module not found: Can't resolve './globals.css'`；
  - 已将 `app/posts/layout.tsx` 恢复为仅含 `border-l-4 pl-4` 的子布局；
  - 将 `metadata`、`html/body/nav/main/footer`、`globals.css` 导入统一放回 `app/layout.tsx`；
  - 验证 `/about`、`/posts/abc`、404 页面与导航页脚显示正常。

### 3. 任务四：服务端组件与客户端组件边界

- AI 用途：提供 `components/LikeButton.tsx` 的 `"use client"` 示例与解释。
- 本人修改/核对：
  - 确认需要交互的组件才加 `"use client"`；
  - 通过注释/恢复 `"use client"` 验证事件绑定与报错现象；
  - 任务 5.5 后把 `LikeButton` 改为接收 `slug`，并移到文章详情页；
  - 首页不再保留点赞按钮，列表统一由 `RemotePosts` 渲染。

### 4. 任务五：数据层、API、Query 与分类过滤

- AI 用途：提供 `lib/types.ts`、`lib/posts.ts`、`app/api/posts/route.ts`、`app/Providers.tsx`、`components/RemotePosts.tsx`、首页与详情页的参考实现。
- 本人修改/核对：
  - 确认 `Post` 类型字段与指导书一致；
  - 确认内存数组挂到 `globalThis`，保证页面与 Route Handler 读写同一份数据；
  - 确认读函数使用 `"use cache"`、`cacheLife("minutes")`、`cacheTag("posts")`；
  - 确认 `RemotePosts` 不使用 `initialData`，通过 `enabled: category !== "全部"` 避免 Next 16 预渲染时间戳问题；
  - 确认 `/api/posts` 返回 JSON、分类过滤可切换、详情页可通过 `generateStaticParams` 预生成。

### 5. 任务六：表单写入

- AI 用途：提供 `app/actions.ts`、`app/new/page.tsx`、`app/new/NewPostForm.tsx`、编辑页与详情页删除入口的参考代码。
- 本人修改/核对：
  - 先跑直连版 `createPost(formData)`，再升级为 `useActionState` 所需的 `createPost(prevState, formData)`；
  - 确认写操作后同时调用 `revalidatePath` 与 `updateTag("posts")`；
  - 确认发布按钮在 `isPending` 时禁用，标题/正文为空时显示服务端错误；
  - 确认编辑保存、删除后自动 `redirect("/")`；
  - 确认保存、删除按钮带 `cursor-pointer`。

### 6. 任务七：体验优化

- AI 用途：提供 `loading.tsx`、`error.tsx`、`Comments.tsx` 和详情页 `Suspense` 包装的参考代码。
- 本人修改/核对：
  - 发现指导书 7.3 写 `import { Comments } from "./Comments"`，而组件为默认导出，已改为 `import Comments from "@/components/Comments"`；
  - 确认 `error.tsx` 首行必须是 `"use client"`；
  - 确认慢组件包在 `Suspense` 中，先出正文再出评论占位；
  - 临时注入错误验证错误边界，验证后已恢复。

### 7. 任务八：部署上线

- AI 用途：梳理全栈部署链路、standalone 产物、pm2、防火墙、Nginx 与数据持久化注意点。
- 本人修改/核对：
  - 明确本项目因 Server Actions 与 Next 16 `cacheComponents` 必须使用 Node 运行时，不走纯静态导出；
  - 在服务器配置 `DATA_DIR`，将文章等写操作原子写入 `data/*.json`；
  - `ecosystem.config.js` 使用 `.next/standalone/server.js`，设置 `HOSTNAME: "0.0.0.0"`、`PORT: 3000`；
  - 构建后拷贝 `public/` 与 `.next/static/` 到 `.next/standalone/`；
  - 腾讯云轻量防火墙放行 TCP 3000；
  - 使用 pm2 守护并设置开机自启；
  - 可选 Nginx 反代，关闭 `proxy_buffering` 以支持流式响应。

## 三、声明

AI 在本实验中作为排错助手、代码参考与机制解释工具使用。所有关键文件均由本人放入项目并实际运行验证；出现报错时由本人复现、按日志定位并修正。报告与部署结果以本地构建和服务器实际访问为准。