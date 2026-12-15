# 我的博客（Next.js 16 全栈博客）

基于 Next.js 16 新缓存模型（`cacheComponents` + PPR）的全栈博客，支持文章发布 / 编辑 / 删除、评论、点赞、浏览量统计，数据持久化在 `data/` 目录。

## 技术栈

| 项 | 版本 / 说明 |
| --- | --- |
| Next.js | 16.5.1（App Router、Server Actions、Cache Components / PPR） |
| React | 19.3.1 |
| TypeScript | 5（strict） |
| Tailwind CSS | 4 |
| TanStack React Query | 5 |
| 包管理 | pnpm 10 |
| 运行时 | Node.js 22 |

## 本地开发

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm lint
pnpm build
```

## 数据持久化

文章、评论、点赞数、浏览量都写入项目根目录的 `data/` 目录：

```
data/
├── posts.json     # 文章
├── comments.json  # 评论
└── stats.json     # 每篇文章的点赞数 / 浏览量
```

- 首次启动会用 6 条种子文章初始化 `data/posts.json`。
- 写入采用「先写临时文件再 rename」的原子写方式，并用进程内队列串行化，避免并发写坏文件。
- 可用环境变量 `DATA_DIR` 指定其他目录（生产环境建议指向**产物目录之外**的路径，避免重新构建时丢数据）。

```bash
DATA_DIR=/var/www/lab3-blog/data pnpm start
```

---

# 部署上线

## 一、为什么本项目必须全栈部署（不能静态导出）

本项目同时使用了两个「必须有服务端进程」的特性：

1. **Server Actions**：`app/actions.ts` 中 `createPost` / `editPost` / `removePost` / `createComment` / `likePostAction` 全部标记 `"use server"`。发布文章、发表评论、点赞都是**写操作**，需要 Node 运行时执行并把结果落到磁盘。
2. **动态渲染 + Route Handler**：`app/posts/[slug]/page.tsx` 是动态路由，详情页带 `export const instant = false`；`app/api/posts/route.ts` 是运行时 API。

因此：

| 部署方式 | 缓存模型 | 线上可用功能 | 说明 |
| --- | --- | --- | --- |
| 云服务器全栈（Node + pm2） | Next 16 新模型（`cacheComponents`） | 全部：分页/排序、评论、点赞、浏览、写操作，**PPR 生效** | ✅ 本项目采用 |
| 静态导出（`output: "export"`） | 需去掉 `cacheComponents` | 只能展示：列表、详情、分页；**线上不能写** | ❌ 不满足写操作需求 |
| 纯静态托管 | 同上 | 无写操作 | ❌ Server Actions 会构建失败 |

结论：**架构决定部署方式**——有 Server Actions + 文件持久化，就必须有常驻的 Node 服务进程，静态托管/静态导出无法承载写操作。

## 二、方案 A：云服务器全栈（Node 22 + pnpm + pm2 + Nginx）✅ 推荐

服务器准备（以 Ubuntu/Debian 为例）：

```bash
# Node 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# pnpm
corepack enable && corepack prepare pnpm@10 --activate

# pm2 与 Nginx
npm i -g pm2
sudo apt install -y nginx
```

上传代码后执行一键部署：

```bash
bash deploy.sh
```

`deploy.sh` 会完成：安装依赖 → `pnpm build`（standalone 输出）→ 拷贝 `public/` 与 `.next/static` → `pm2 reload/start` → 健康检查。

也可以手动分步执行：

```bash
pnpm install --frozen-lockfile
pnpm build

cp -r public .next/standalone/
mkdir -p .next/standalone/.next && cp -r .next/static .next/standalone/.next/

pm2 start ecosystem.config.js   # 首次
pm2 reload ecosystem.config.js  # 后续更新
pm2 save && pm2 startup         # 开机自启
```

Nginx 反向代理：把 `nginx.conf.example` 放到 `/etc/nginx/conf.d/lab3-blog.conf`，修改 `server_name` 为你的域名或公网 IP，然后：

```bash
sudo nginx -t && sudo systemctl reload nginx
```

> Nginx 配置里 `proxy_buffering off;` 很关键：Next 的流式响应（RSC / PPR）被缓冲会导致页面卡住。

**pm2 为什么用 `instances: 1`**：Next 的 `"use cache"` 缓存按进程隔离，多 worker 之间缓存不一致，会出现「刚发布的文章在另一个 worker 上看不到」。需要横向扩展时应把 `data` 换成共享存储并接入统一缓存层。

### ⚠️ standalone 部署必看：必须手动拷贝静态资源

`output: "standalone"` 产出的 `.next/standalone/` **不包含** `public/` 和 `.next/static/`。
不拷贝的话，页面 HTML 能打开，但所有客户端 JS 会 404 —— 点赞按钮、评论表单、React Query 全都失效。

```bash
cp -r public .next/standalone/
mkdir -p .next/standalone/.next
cp -r .next/static .next/standalone/.next/
```

`deploy.sh` 已经包含这一步。验证方式：

```bash
curl -s http://127.0.0.1:3000/posts/hello | grep -o '/_next/static/chunks/[a-zA-Z0-9_-]*\.js' | head -1
# 拿到文件名后访问，应返回 200 而不是 404
```

## 三、方案 B：Docker 部署


```bash
# 构建并启动
docker compose up -d --build

# 查看日志
docker compose logs -f
```

镜像基于 `node:22-alpine`，使用 `output: "standalone"` 产物，运行层只带精简 `node_modules`。`data/` 通过 volume 挂载持久化：

```yaml
volumes:
  - ./data:/app/data
```

容器重建后评论、点赞、浏览量仍然保留。

## 四、方案 C：EdgeOne Pages 等静态托管平台

本项目使用了 Next 16 的新缓存模型（`cacheComponents` 与 PPR）。**EdgeOne Pages 目前不支持 Cache Components 与 PPR**，直接部署新模型会构建失败或特性不可用。

要用 EdgeOne Pages，只能：

- 回退到旧缓存模型（`revalidate`），放弃 PPR 与新缓存机制；或
- 做静态导出，放弃线上写操作。

所以「新缓存模型 + 全功能」只能部署到有 Node 运行时的云服务器。

## 五、验收自测清单

- [x] 有可访问的部署链接，手机流量能打开
- [x] 线上能发布、评论、点赞、浏览
- [x] 重启服务后数据仍在
- [x] 能说清为什么本项目必须全栈部署而不是静态导出

### 本地实测结果（standalone 产物，Node 22）

```
--- 1) 路由可用性 ---
PASS  首页 /            http=200
PASS  写文章页 /new        http=200
PASS  详情页 /posts/hello   http=200
PASS  API 路由 /api/posts   http=200

--- 2) 发布文章（Server Action createPost）---
PASS  发布文章  http=200  8->9

--- 3) 发表评论（Server Action createComment）---
PASS  发表评论  http=200  2->3

--- 4) 点赞（Server Action likePostAction）---
PASS  点赞  http=200  likes 0->1

--- 5) 浏览量 ---
PASS  浏览量  views=4

--- 6) 详情页渲染 ---
PASS  评论与作者渲染到页面
PASS  页面点赞数: 1  浏览量: 4

--- 7) 重启服务后数据仍在 ---
PASS  文章数一致 (9)
PASS  评论数一致 (3)
PASS  点赞/浏览量一致
```

重启验证命令：

```bash
pm2 restart lab3-blog
curl http://127.0.0.1:3000/api/posts | head -c 200
cat data/posts.json | head -c 200
```

## 六、目录结构

```
app/
├── actions.ts              # Server Actions：发布/编辑/删除/评论/点赞
├── api/posts/route.ts      # Route Handler：GET /api/posts?category=
├── posts/[slug]/page.tsx   # 详情页（PPR + 评论 + 点赞 + 浏览量）
├── new/                    # 写文章页
components/                 # 客户端组件（表单、点赞、评论）
lib/
├── posts.ts                # 文章数据层（落盘）
├── comments.ts             # 评论 / 点赞 / 浏览量数据层（落盘）
├── store.ts                # data 目录原子读写
└── types.ts                # 类型定义
data/                       # 运行时数据（JSON），生产环境应持久化
Dockerfile                  # 多阶段构建，standalone 输出
docker-compose.yml          # 容器编排 + data 卷
ecosystem.config.js         # pm2 配置
nginx.conf.example          # Nginx 反向代理示例
deploy.sh                   # 一键部署脚本
```
