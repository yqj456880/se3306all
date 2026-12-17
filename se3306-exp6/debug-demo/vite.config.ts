import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// /api 转发到本地 mock 服务（8787），这样 Network 面板里能看到真实的 401
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8787',
    },
  },
})