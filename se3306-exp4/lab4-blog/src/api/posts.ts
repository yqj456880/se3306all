import type { Post } from '../types'
import { useBlogStore } from '../stores/blog'

let mockFail = false

export function setMockFail(v: boolean) {
  mockFail = v
}

export async function getPosts(): Promise<Post[]> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  if (mockFail) throw new Error('模拟接口失败')
  const store = useBlogStore()
  return store.posts
}