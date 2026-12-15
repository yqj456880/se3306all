# lab4-blog

实验四：Vue3 博客迁移项目。把实验三的 Next.js 博客用 Vue3 重写，覆盖列表、搜索、点赞、详情、404、发布、评论、加载与错误重试等核心功能。

## 技术栈

- Vue 3（组合式 API `<script setup>`）
- Vite + TypeScript
- Vue Router
- Pinia + `pinia-plugin-persistedstate`
- Axios（预留；当前接口用本地模拟延迟与失败）

## 功能清单

- 文章列表：`v-for` 渲染 `PostItem` 组件
- 搜索过滤：`v-model` + `computed` 即时过滤，空结果有提示
- 点赞：子组件 `emit` 上抛，写入 Pinia，刷新后仍在
- 文章详情：`/posts/:id` 动态路由，刷新不丢
- 404：未匹配路由兜底
- 发布文章：标题校验，发布后回首页并立即出现
- 评论：详情页即时显示，刷新后仍在
- 加载与错误：模拟 0.8 秒延迟，失败可重试
- 空状态：搜索无结果、无评论均有提示

## 目录结构

```text
lab4-blog/
├── src/
│   ├── api/posts.ts          # 模拟接口，延迟与失败控制
│   ├── components/PostItem.vue
│   ├── router/index.ts       # 路由与 404 兜底
│   ├── stores/blog.ts        # Pinia store，持久化
│   ├── views/
│   │   ├── Home.vue          # 列表、搜索、加载/失败/重试
│   │   ├── PostDetail.vue    # 详情、点赞、评论
│   │   ├── NewPost.vue       # 发布表单
│   │   └── NotFound.vue      # 404
│   ├── App.vue
│   ├── main.ts
│   ├── style.css
│   └── types.ts
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
