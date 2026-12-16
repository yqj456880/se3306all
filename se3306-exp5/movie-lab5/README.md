# Movie Lab 5

Vue 3 + TypeScript 的电影片单练习项目，覆盖类型化 SFC、组件事件、Vitest、
类型检查和生产构建。

## 开发与验证

```sh
pnpm install
pnpm dev
pnpm test
pnpm typecheck
pnpm coverage
pnpm build
pnpm preview
```

`pnpm preview` 用于本地预览 `dist/` 中的生产构建。

## 练习结构

- `src/types.ts` 是 App、MovieList、MovieCard、API 和组合式函数共用的 `Movie` 类型。
- `src/api/movies.ts` 返回带 300ms 延迟的假数据；App 处理加载和失败状态。
- MovieList 初始显示三部电影，每次加载三部，且不会超过片单总数。
- MovieCard 使用类型化 props、`withDefaults` 默认尺寸和元组式 `toggle` 事件。
- `src/**/*.spec.ts` 包含组件交互、组合式函数和接口 mock 测试。

组件的 `size` 只接受 `sm`、`md`、`lg`；电影年份和事件 id 均为 `number`。
所有业务组件和 API 都复用同一个 `Movie` 类型，不使用 `any`。
