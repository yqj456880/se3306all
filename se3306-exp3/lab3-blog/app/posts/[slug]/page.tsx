import { Suspense } from "react";
import Link from "next/link";
import { getPost, getPosts } from "@/lib/posts";
import { getComments, countView, getStats } from "@/lib/comments";
import { removePost } from "@/app/actions";
import LikeButton from "@/components/LikeButton";
import Comments from "@/components/Comments";

export const instant = false;

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

/** 浏览量 +1；与正文并行渲染，不阻塞首屏 */
async function ViewCounter({ slug }: { slug: string }) {
  await countView(slug);
  return null;
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) return <p>文章不存在</p>;

  const [comments, stats] = await Promise.all([
    getComments(post.slug),
    getStats(post.slug),
  ]);

  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold">{post.title}</h1>
      <p className="text-sm text-gray-500">
        {post.category} · {post.publishedAt}
      </p>
      <p>{post.content}</p>

      <div className="flex items-center gap-3">
        <LikeButton slug={post.slug} likes={stats.likes} />
        <span className="text-sm text-gray-500">浏览 {stats.views}</span>
        <Suspense fallback={null}>
          <ViewCounter slug={post.slug} />
        </Suspense>
      </div>

      <Suspense fallback={<p>评论加载中…</p>}>
        <Comments postSlug={post.slug} comments={comments} />
      </Suspense>

      <div className="flex items-center gap-4 pt-4 border-t">
        <Link
          href={`/posts/${post.slug}/edit`}
          className="text-blue-600 hover:underline cursor-pointer"
        >
          编辑本文
        </Link>

        <form action={removePost}>
          <input type="hidden" name="slug" value={post.slug} />
          <button className="text-red-600 cursor-pointer hover:underline">
            删除本文
          </button>
        </form>
      </div>
    </article>
  );
}
