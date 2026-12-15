import type { Comment, PostStats } from "./types";
import { DATA_FILES, readJson, writeJson } from "./store";

let writeChain: Promise<unknown> = Promise.resolve();
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const result = writeChain.then(task, task);
  writeChain = result.catch(() => undefined);
  return result;
}

async function loadComments(): Promise<Comment[]> {
  const stored = await readJson<Comment[] | null>(DATA_FILES.comments, null);
  if (stored && Array.isArray(stored)) return stored;
  await writeJson(DATA_FILES.comments, []);
  return [];
}

async function loadStats(): Promise<Record<string, PostStats>> {
  const stored = await readJson<Record<string, PostStats> | null>(
    DATA_FILES.stats,
    null,
  );
  if (stored && typeof stored === "object") return stored;
  await writeJson(DATA_FILES.stats, {});
  return {};
}

/** 某篇文章的评论（按时间倒序） */
export async function getComments(postSlug: string): Promise<Comment[]> {
  const all = await loadComments();
  return all
    .filter((c) => c.postSlug === postSlug)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function addComment(
  postSlug: string,
  author: string,
  content: string,
): Promise<Comment> {
  return enqueue(async () => {
    const all = await loadComments();
    const comment: Comment = {
      id: String(Date.now()) + "-" + Math.random().toString(36).slice(2, 7),
      postSlug,
      author: author.trim() || "匿名读者",
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };
    all.push(comment);
    await writeJson(DATA_FILES.comments, all);
    return comment;
  });
}

export async function deleteComment(id: string): Promise<boolean> {
  return enqueue(async () => {
    const all = await loadComments();
    const i = all.findIndex((c) => c.id === id);
    if (i < 0) return false;
    all.splice(i, 1);
    await writeJson(DATA_FILES.comments, all);
    return true;
  });
}

/** 读取点赞数与浏览量 */
export async function getStats(postSlug: string): Promise<PostStats> {
  const stats = await loadStats();
  return stats[postSlug] ?? { likes: 0, views: 0 };
}

export async function likePost(postSlug: string): Promise<PostStats> {
  return enqueue(async () => {
    const stats = await loadStats();
    const cur = stats[postSlug] ?? { likes: 0, views: 0 };
    const next: PostStats = { likes: cur.likes + 1, views: cur.views };
    stats[postSlug] = next;
    await writeJson(DATA_FILES.stats, stats);
    return next;
  });
}

/** 浏览量 +1 */
export async function countView(postSlug: string): Promise<PostStats> {
  return enqueue(async () => {
    const stats = await loadStats();
    const cur = stats[postSlug] ?? { likes: 0, views: 0 };
    const next: PostStats = { likes: cur.likes, views: cur.views + 1 };
    stats[postSlug] = next;
    await writeJson(DATA_FILES.stats, stats);
    return next;
  });
}
