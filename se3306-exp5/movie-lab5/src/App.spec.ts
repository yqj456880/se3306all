import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import App from './App.vue'
import { fetchMovies } from './api/movies'

vi.mock('./api/movies')

describe('App', () => {
  beforeEach(() => vi.resetAllMocks())

  it('成功加载后展示电影并能切换已看状态', async () => {
    vi.mocked(fetchMovies).mockResolvedValue([
      { id: 1, title: '无间道', year: 2002 },
      { id: 2, title: '花样年华', year: 2000 },
    ])

    const wrapper = mount(App)
    await flushPromises()

    expect(wrapper.findAll('[data-test="item"]')).toHaveLength(2)
    expect(wrapper.text()).toContain('无间道')

    await wrapper.get('[data-test="toggle"]').trigger('click')
    expect(wrapper.get('[data-test="toggle"]').text()).toBe('已看')
    expect(wrapper.text()).toContain('1 / 2 已看')
  })

  it('请求失败时展示错误提示', async () => {
    vi.mocked(fetchMovies).mockRejectedValue(new Error('offline'))

    const wrapper = mount(App)
    await flushPromises()

    expect(wrapper.get('[data-test="error"]').text()).toContain('加载失败')
  })
})
