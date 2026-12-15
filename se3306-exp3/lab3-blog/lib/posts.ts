import type { Post } from "./types";
import { cacheLife, cacheTag } from "next/cache";
import { DATA_FILES, readJson, writeJson } from "./store";

const seedPosts: Post[] = [
  {
    id: "1700000000001",
    slug: "hello",
    title: "我的第一篇博客",
    content: "从 create-vite 到 create-next-app。",
    category: "技术",
    publishedAt: "2026-10-01",
  },
  {
    id: "1700000000002",
    slug: "fullstack",
    title: "全栈是什么感觉",
    content: "后厨直接端菜，传菜员少跑一半路。",
    category: "随笔",
    publishedAt: "2026-10-02",
  },
  {
    id: "1700000000003",
    slug: "rsc-notes",
    title: "RSC 学习笔记",
    content: "服务端组件省掉了多少浏览器 JS。",
    category: "技术",
    publishedAt: "2026-09-28",
  },
  {
    id: "1700000000004",
    slug: "tailwind-notes",
    title: "Tailwind 上手记录",
    content: "原子类写多了，改样式反而更快。",
    category: "技术",
    publishedAt: "2026-09-20",
  },
  {
    id: "1700000000005",
    slug: "campus-life",
    title: "校园生活随笔",
    content: "图书馆的座位比食堂的饭难抢。",
    category: "生活",
    publishedAt: "2026-09-15",
  },
  {
    id: "1700000000006",
    slug: "study-plan",
    title: "这个学期的学习计划",
    content: "每周留两个晚上写代码。",
    category: "随笔",
    publishedAt: "2026-09-10",
  },
];

/**
 * 串行化写操作，避免并发写同一文件时互相覆盖。
 * pm2 多 worker / 多实例共享同一个 data 目录时也能保持数据一致。
 */
let writeChain: Promise<unknown> = Promise.resolve();
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const result = writeChain.then(task, task);
  writeChain = result.catch(() => undefined);
  return result;
}

/** 读取全部文章；首次运行时用种子数据初始化 data/posts.json */
async function loadPosts(): Promise<Post[]> {
  const stored = await readJson<Post[] | null>(DATA_FILES.posts, null);
  if (stored && Array.isArray(stored)) return stored;
  await writeJson(DATA_FILES.posts, seedPosts);
  return seedPosts;
}

export async function getPosts(category?: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");

  const posts = await loadPosts();
  return category && category !== "全部"
    ? posts.filter((p) => p.category === category)
    : posts;
}

export async function getPost(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  const posts = await loadPosts();
  return posts.find((p) => p.slug === slug);
}

export async function getCategories() {
  const all = await getPosts();
  return ["全部", ...Array.from(new Set(all.map((p) => p.category)))];
}

/** 生成不冲突的 slug：post-<时间戳>，重复时追加序号 */
async function uniqueSlug(): Promise<string> {
  const posts = await loadPosts();
  const base =
    "post-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  let slug = base;
  let i = 1;
  while (posts.some((p) => p.slug === slug)) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

export async function addPost(p: Omit<Post, "id" | "slug" | "publishedAt">) {
  return enqueue(async () => {
    const posts = await loadPosts();
    const slug = await uniqueSlug();
    const post: Post = {
      ...p,
      id: String(Date.now()),
      slug,
      publishedAt: new Date().toISOString().slice(0, 10),
    };
    posts.unshift(post);
    await writeJson(DATA_FILES.posts, posts);
    return post;
  });
}

export async function updatePost(slug: string, patch: Partial<Post>) {
  return enqueue(async () => {
    const posts = await loadPosts();
    const i = posts.findIndex((p) => p.slug === slug);
    if (i < 0) return undefined;
    posts[i] = { ...posts[i], ...patch };
    await writeJson(DATA_FILES.posts, posts);
    return posts[i];
  });
}

export async function deletePost(slug: string) {
  return enqueue(async () => {
    const posts = await loadPosts();
    const i = posts.findIndex((p) => p.slug === slug);
    if (i < 0) return false;
    posts.splice(i, 1);
    await writeJson(DATA_FILES.posts, posts);
    return true;
  });
}
