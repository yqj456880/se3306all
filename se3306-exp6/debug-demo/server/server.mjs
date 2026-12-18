// 零依赖 mock 接口：node server/server.mjs（本地开发用）
// 部署到 Netlify 后，同样的逻辑由 netlify/functions/api.mts 提供
import { createServer } from 'node:http'
import { handleMock, TOKEN } from './mock.mjs'

const PORT = 8787

createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const { status, body } = handleMock(url.pathname, req.headers.authorization || '')
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}).listen(PORT, () => {
  console.log(`mock api 已启动：http://localhost:${PORT}`)
  console.log(`可用 token：${TOKEN}`)
})
