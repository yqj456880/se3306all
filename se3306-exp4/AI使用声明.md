# AI 使用声明

- 实验：实验四 Vue3 博客迁移
- 项目：lab4-blog
- 技术栈：Vue 3 + Vite + TypeScript + Vue Router + Pinia + pinia-plugin-persistedstate + Axios
- 声明人：本人
- 日期：2026-12-15

## 一、AI 使用范围

本实验使用 AI 辅助完成以下环节：

1. 项目创建与依赖选择：Vite Vue-TS 模板，补充 vue-router、pinia、pinia-plugin-persistedstate、axios；
2. 组件拆分与通信：`PostItem.vue` 的 props/emits、点赞事件上抛、列表渲染与搜索过滤；
3. 状态管理：Pinia setup store、点赞/评论/发布写操作、持久化配置；
4. 路由与 404：`/posts/:id` 动态路由、`/:pathMatch(.*)*` 兜底；
5. 异步三态：模拟接口延迟、加载中/成功/失败状态、失败重试；
6. 样式、实验报告对照表与体会措辞参考。

AI 未替代本人完成：项目本地运行、页面点击验证、刷新持久化验证、失败与重试测试、截图、Gitee 提交和最终代码取舍。

## 二、具体使用点与本人修改记录

### 1. 建项目与依赖

- AI 用途：给出 `pnpm create vite lab4-blog --template vue-ts` 与依赖安装命令。
- 本人修改/执行：
  - 实际创建项目并安装 `vue-router`、`pinia`、`pinia-plugin-persistedstate`、`axios`；
  - 确认 `pnpm dev` 端口 5173 可正常打开；
  - 在 `main.ts` 注册 Pinia、持久化插件和 Router，确认页面不报错。

### 2. 列表、搜索与组件化

- AI 用途：提供 `PostItem.vue` 与 `Home.vue` 的参考结构。
- 本人修改/核对：
  - `Home.vue` 用 `v-for` 渲染 `PostItem`；
  - 搜索词用 `v-model` 绑定 `keyword`，过滤结果用 `computed` 而不是普通函数；
  - 列表为空时用 `v-if` 显示空状态提示；
  - 确认 `computed` 有缓存，依赖不变时不重复计算。

### 3. 点赞与浏览量持久化

- AI 用途：提供 Pinia store 与 `persist: true` 的参考写法。
- 本人修改/核对：
  - 点赞事件从 `PostItem` 用 `emit('like', id)` 上抛，Home 调用 `blog.likePost`；
  - 点赞数写入 Pinia，刷新页面后仍在；
  - 确认点赞后列表和详情两处计数同步变化。

### 4. 详情与路由

- AI 用途：提供 `useRoute`、动态路由和 404 兜底参考。
- 本人修改/核对：
  - `route.params.id` 是字符串，用 `computed(() => Number(route.params.id))` 转数字后再查 `blogById`；
  - 刷新详情页不丢数据；
  - 乱输地址进入 404 页面；
  - 核对 `router/index.ts` 中 `/:pathMatch(.*)*` 兜底路由。

### 5. 发布与评论

- AI 用途：提供发布表单和评论表单参考代码。
- 本人修改/核对：
  - 标题为空时阻止发布并给出提示；
  - 发布成功后 `router.push('/')` 回列表，新文章立即出现；
  - 评论写入对应文章的 `comments` 数组，详情页即时显示，刷新后仍在；
  - 评论输入做 `trim()`，空评论不提交。

### 6. 加载与错误

- AI 用途：提供 `loading / error / retry` 三态参考结构。
- 本人修改/核对：
  - 模拟接口延迟 0.5～1 秒；
  - 失败时显示“载入失败，请稍后再试”和“重试”按钮；
  - 点重试后恢复列表；
  - 保存了加载中、成功、失败三种状态截图。

### 7. 报告与对照表

- AI 用途：提供 Vue3 与 Next.js 对照表措辞和实验体会参考。
- 本人修改：
  - 按自己项目实际情况改写对照表与体会；
  - 补充截图说明、遇到的问题及解决方式。

## 三、声明

AI 在本实验中作为脚手架参考、代码草稿、报错排查和机制解释工具使用。所有关键文件均由本人放入项目并实际运行验证；点赞持久化、搜索过滤、404、发布校验、评论持久化、加载失败与重试均经过本人手动测试并截图。实验提交以本地运行结果和 Gitee 仓库为准。
