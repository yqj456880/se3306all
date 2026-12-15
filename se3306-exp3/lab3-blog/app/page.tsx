import { getPosts, getCategories } from "@/lib/posts";
import RemotePosts from "@/components/RemotePosts";

export default async function HomePage() {
  const posts = await getPosts();
  const categories = await getCategories();
  const listKey = posts.map((p) => p.id).join("-");

  return (
    <RemotePosts
      key={listKey}
      categories={categories}
      initialPosts={posts}
    />
  );
}