import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import MovieCard from './MovieCard.vue'

const movie = { id: 1, title: '肖申克的救赎', year: 1994 }

describe('MovieCard', () => {
  it('把标题和年份渲染出来', () => {
    const wrapper = mount(MovieCard, { props: { movie } })
    expect(wrapper.get('[data-test="title"]').text()).toBe('肖申克的救赎')
    expect(wrapper.get('[data-test="year"]').text()).toContain('1994')
    expect(wrapper.classes()).toContain('movie-card--md')
  })

  it('点击切换按钮时 emit 出正确的 id', async () => {
    const wrapper = mount(MovieCard, { props: { movie } })
    await wrapper.get('[data-test="toggle"]').trigger('click')
    expect(wrapper.emitted('toggle')).toEqual([[1]])
  })

  it('换一个 prop 后视图跟着变', async () => {
    const wrapper = mount(MovieCard, { props: { movie } })
    await wrapper.setProps({
      movie: { id: 2, title: '霸王别姬', year: 1993 },
    })
    expect(wrapper.get('[data-test="title"]').text()).toBe('霸王别姬')
  })

  it('已看状态和尺寸通过 props 更新', async () => {
    const wrapper = mount(MovieCard, { props: { movie } })
    await wrapper.setProps({ size: 'lg', watched: true })
    expect(wrapper.classes()).toContain('movie-card--lg')
    expect(wrapper.get('[data-test="toggle"]').text()).toBe('已看')
    expect(wrapper.get('[data-test="toggle"]').attributes('aria-pressed')).toBe('true')
  })
})