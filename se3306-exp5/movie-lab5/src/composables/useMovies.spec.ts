import { describe, it, expect, beforeEach } from 'vitest'
import { useMovies } from './useMovies'
import type { Movie } from '../types'

describe('useMovies', () => {
  beforeEach(() => localStorage.clear())

  it('add 会生成 id 并写进 localStorage', () => {
    const { list, add } = useMovies()
    const m = add({ title: '大话西游', year: 1995 })
    expect(m.id).toBeGreaterThan(0)
    expect(list.value).toHaveLength(1)
    const stored = localStorage.getItem('movies')
    expect(stored).not.toBeNull()
    if (stored === null) throw new Error('movies was not saved')
    const persisted = JSON.parse(stored) as Movie[]
    expect(persisted[0].title).toBe('大话西游')
  })

  it('remove 删除存在的返回 true，不存在的返回 false', () => {
    const { add, remove } = useMovies()
    const m = add({ title: '活着', year: 1994 })
    expect(remove(m.id)).toBe(true)
    expect(remove(999999)).toBe(false)
  })

  it('类型契约：title 必须是 string', () => {
    const { add } = useMovies()
    // @ts-expect-error title 必须是 string，传 number 应报错
    add({ title: 123, year: 1994 })
  })
})