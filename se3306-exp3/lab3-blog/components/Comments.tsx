"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createComment, type CommentState } from "@/app/actions";
import type { Comment } from "@/lib/types";

const initialState: CommentState = { ok: false, error: "" };

export default function Comments({
  postSlug,
  comments,
}: {
  postSlug: string;
  comments: Comment[];
}) {
  const [state, formAction, isPending] = useActionState(
    createComment,
    initialState,
  );
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">评论（{comments.length}）</h2>

      {comments.length === 0 ? (
        <p className="text-sm text-gray-500">还没有评论，来说两句吧。</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c.id} className="border-b pb-2">
              <p className="text-sm font-medium">
                {c.author}
                <span className="ml-2 text-xs text-gray-400">
                  {new Date(c.createdAt).toLocaleString("zh-CN")}
                </span>
              </p>
              <p className="text-sm whitespace-pre-wrap">{c.content}</p>
            </li>
          ))}
        </ul>
      )}

      <form ref={formRef} action={formAction} className="space-y-2">
        <input type="hidden" name="postSlug" value={postSlug} />
        <input
          name="author"
          placeholder="你的昵称（可选）"
          className="border p-2 block w-full"
        />
        <textarea
          name="content"
          placeholder="写下你的评论…"
          className="border p-2 block w-full"
          required
        />
        {state.error && <p className="text-red-600 text-sm">{state.error}</p>}
        <button
          disabled={isPending}
          className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? "提交中..." : "发表评论"}
        </button>
      </form>
    </section>
  );
}
