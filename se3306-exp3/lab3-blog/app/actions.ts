"use server";

import { addPost, updatePost, deletePost } from "@/lib/posts";
import { addComment, likePost } from "@/lib/comments";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

export type CreateState = { ok?: boolean; error?: string };

export async function createPost(
  prevState: CreateState,
  formData: FormData,
): Promise<CreateState> {
  void prevState;
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const category = String(formData.get("category") || "技术");

  if (!title || !content) {
    return { ok: false, error: "标题和正文不能为空" };
  }

  await addPost({ title, content, category });
  revalidatePath("/");
  updateTag("posts");
  return { ok: true };
}

export async function editPost(formData: FormData) {
  const slug = String(formData.get("slug"));
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();

  await updatePost(slug, { title, content });
  revalidatePath("/");
  revalidatePath(`/posts/${slug}`);
  updateTag("posts");
  redirect("/");
}

export async function removePost(formData: FormData) {
  const slug = String(formData.get("slug"));
  await deletePost(slug);
  revalidatePath("/");
  updateTag("posts");
  redirect("/");
}

export type CommentState = { ok?: boolean; error?: string };

/** 发表评论 */
export async function createComment(
  prevState: CommentState,
  formData: FormData,
): Promise<CommentState> {
  void prevState;
  const postSlug = String(formData.get("postSlug") || "");
  const author = String(formData.get("author") || "").trim();
  const content = String(formData.get("content") || "").trim();

  if (!postSlug) return { ok: false, error: "缺少文章标识" };
  if (!content) return { ok: false, error: "评论内容不能为空" };

  await addComment(postSlug, author, content);
  revalidatePath(`/posts/${postSlug}`);
  return { ok: true };
}

/** 点赞 */
export async function likePostAction(postSlug: string): Promise<{ likes: number }> {
  const stats = await likePost(postSlug);
  revalidatePath(`/posts/${postSlug}`);
  return { likes: stats.likes };
}
