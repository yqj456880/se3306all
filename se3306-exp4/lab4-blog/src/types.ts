export type Comment = {
  id: number
  text: string
  createdAt: string
}

export type Post = {
  id: number
  title: string
  content: string
  category: string
  publishedAt: string
  likes: number
  comments: Comment[]
}