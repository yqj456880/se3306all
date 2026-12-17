import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

const app = createApp(App)

// 关键：接住子组件的渲染错误，否则一处报错整页白到底、连演示开关都点不到
app.config.errorHandler = (err, _instance, info) => {
  console.error('[demo] 捕获到错误（' + info + '）：', err)
}

app.use(router).mount('#app')