export type Post = {
  id: string;
  slug: string;
  title: string;
  content: string;
  category: string;
  publishedAt: string;
};

export type Comment = {
  id: string;
  postSlug: string;
  author: string;
  content: string;
  createdAt: string;
};

export type PostStats = {
  likes: number;
  views: number;
};
