import { afterEach, describe, it, expect, vi } from 'vitest'
import { fetchMovies } from './movies'

afterEach(() => {
  vi.useRealTimers()
})

describe('fetchMovies', () => {
  it('300ms 后返回假电影数据', async () => {
    vi.useFakeTimers()
    const response = fetchMovies()
    let settled = false
    void response.then(() => {
      settled = true
    })

    await vi.advanceTimersByTimeAsync(299)
    expect(settled).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    await expect(response).resolves.toHaveLength(7)
  })
})
