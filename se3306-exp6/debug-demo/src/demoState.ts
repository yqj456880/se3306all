import { reactive } from 'vue'

// 演示开关集中放在这里：即使页面组件被渲染错误打崩，顶栏依然能操作
export const demo = reactive({
  unsafe: true,   // true = 不判空，复现白屏；false = 已经修好
  virtual: true,  // true = 开启虚拟滚动；false = 一次渲染 5000 行
})