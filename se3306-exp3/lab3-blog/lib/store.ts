import { promises as fs } from "fs";
import path from "path";

/**
 * 数据目录：开发时位于项目根目录 data/，生产环境可用 DATA_DIR 覆盖
 * （Docker / 云服务器上通常挂载为持久化卷，避免容器或 pm2 重启丢数据）。
 */
export const DATA_DIR =
  process.env.DATA_DIR ?? path.join(process.cwd(), "data");

export const DATA_FILES = {
  posts: path.join(DATA_DIR, "posts.json"),
  comments: path.join(DATA_DIR, "comments.json"),
  stats: path.join(DATA_DIR, "stats.json"),
} as const;

export async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

/**
 * 读 JSON 文件；文件不存在或内容损坏时回退到默认值，
 * 保证首次启动（空目录）和异常中断后都能正常提供服务。
 */
export async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as T;
  } catch (err) {
    const e = err as NodeJS.ErrnoException;
    if (e.code === "ENOENT") return fallback;
    console.error(`[store] 读取 ${file} 失败，使用默认值：`, e.message);
    return fallback;
  }
}

/** 原子写：先写临时文件再 rename，避免进程被杀导致文件写坏 */
export async function writeJson<T>(file: string, value: T): Promise<void> {
  await ensureDataDir();
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2), "utf8");
  await fs.rename(tmp, file);
}
