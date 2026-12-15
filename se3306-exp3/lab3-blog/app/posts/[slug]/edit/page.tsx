import { getPost, getPosts } from "@/lib/posts";
import { getStats } from "@/lib/comments";
import { removePost } from "@/app/actions";
import LikeButton from "@/components/LikeButton";
import Link from "next/link";

export const instant = false;

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) return <p>文章不存在</p>;

  const stats = await getStats(post.slug);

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
      </div>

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
