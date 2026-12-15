"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { likePostAction } from "@/app/actions";

export default function LikeButton({
  slug,
  likes,
}: {
  slug: string;
  likes: number;
}) {
  const [count, setCount] = useState(likes);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleLike() {
    startTransition(async () => {
      const res = await likePostAction(slug);
      setCount(res.likes);
      router.refresh();
    });
  }

  return (
    <button
      onClick={handleLike}
      disabled={pending}
      aria-label={`给文章 ${slug} 点赞`}
      className="border px-3 py-1 rounded cursor-pointer hover:bg-gray-100 disabled:opacity-50"
    >
      点赞 {count}
    </button>
  );
}
