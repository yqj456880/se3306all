import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import MovieList from './MovieList.vue'

const movies = Array.from({ length: 7 }, (_, index) => ({
  id: index + 1,
  title: `电影 ${index + 1}`,
  year: 2000 + index,
}))

describe('MovieList', () => {
  it('初始显示三部电影，每次加载更多三部', async () => {
    const wrapper = mount(MovieList, { props: { movies, watchedIds: [] } })
    expect(wrapper.findAll('[data-test="item"]')).toHaveLength(3)

    await wrapper.get('[data-test="load-more"]').trigger('click')
    expect(wrapper.findAll('[data-test="item"]')).toHaveLength(6)

    await wrapper.get('[data-test="load-more"]').trigger('click')
    expect(wrapper.findAll('[data-test="item"]')).toHaveLength(7)
    expect(wrapper.find('[data-test="load-more"]').exists()).toBe(false)
  })

  it('转发卡片的 toggle 事件和 id', async () => {
    const wrapper = mount(MovieList, { props: { movies, watchedIds: [] } })
    await wrapper.get('[data-test="toggle"]').trigger('click')
    expect(wrapper.emitted('toggle')).toEqual([[1]])
  })

  it('电影数量少于三部时不显示加载更多', () => {
    const wrapper = mount(MovieList, {
      props: { movies: movies.slice(0, 2), watchedIds: [] },
    })
    expect(wrapper.findAll('[data-test="item"]')).toHaveLength(2)
    expect(wrapper.find('[data-test="load-more"]').exists()).toBe(false)
  })
})