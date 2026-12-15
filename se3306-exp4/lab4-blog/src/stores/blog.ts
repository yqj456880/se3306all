import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Post } from '../types'

export const useBlogStore = defineStore(
  'blog',
  () => {
    const posts = ref<Post[]>([
      {
        id: 1,
        title: '你好，博客站',
        content: '这是第一篇博客。',
        category: '技术',
        publishedAt: '2026-10-01',
        likes: 0,
        comments: [],
      },
      {
        id: 2,
        title: 'Vue3 迁移记录',
        content: '从 Next.js 迁到 Vue3。',
        category: '技术',
        publishedAt: '2026-10-02',
        likes: 0,
        comments: [],
      },
      {
        id: 3,
        title: '校园生活随笔',
        content: '图书馆的座位比食堂的饭难抢。',
        category: '生活',
        publishedAt: '2026-09-15',
        likes: 0,
        comments: [],
      },
    ])

    const nextId = ref(4)

    const blogById = computed(() => {
      const map: Record<number, Post> = {}
      posts.value.forEach((p) => {
        map[p.id] = p
      })
      return map
    })

    function likePost(id: number) {
      const p = posts.value.find((x) => x.id === id)
      if (p) p.likes++
    }

    function addPost(payload: {
      title: string
      content: string
      category: string
    }) {
      const post: Post = {
        id: nextId.value++,
        title: payload.title,
        content: payload.content,
        category: payload.category,
        publishedAt: new Date().toISOString().slice(0, 10),
        likes: 0,
        comments: [],
      }
      posts.value.unshift(post)
      return post
    }

    function addComment(postId: number, text: string) {
      const p = posts.value.find((x) => x.id === postId)
      if (!p) return
      p.comments.push({
        id: Date.now(),
        text,
        createdAt: new Date().toISOString().slice(0, 10),
      })
    }

    return { posts, blogById, likePost, addPost, addComment }
  },
  {
    persist: true,
  },
)