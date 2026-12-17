// 零依赖 mock 接口：node server/server.mjs
// 只有带上 Authorization: Bearer demo-token-abc 才放行，否则一律 401
import { createServer } from 'node:http'

const PORT = 8787
const TOKEN = 'demo-token-abc'

const fans = Array.from({ length: 5000 }, (_, i) => ({
  id: i + 1,
  name: '粉丝' + (i + 1),
}))

function ok(res, data, code = 200) {
  res.statusCode = code
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(data))
}

createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const path = url.pathname
  const auth = req.headers.authorization || ''

  if (path === '/api/login') {
    return ok(res, { token: TOKEN })
  }

  if (path.startsWith('/api/')) {
    if (auth !== `Bearer ${TOKEN}`) {
      // 特意把收到的值回显出来，便于在 Network 的 Response 里对照
      return ok(res, { message: '未授权：收到的 Authorization 是「' + auth + '」' }, 401)
    }
  }

  if (path === '/api/user/42') {
    return ok(res, { id: 42, name: '李雷', fans: 5000 })
  }
  if (path === '/api/user/42/fans') {
    return ok(res, fans)
  }

  return ok(res, { message: 'not found' }, 404)
}).listen(PORT, () => {
  console.log(`mock api 已启动：http://localhost:${PORT}`)
  console.log(`可用 token：${TOKEN}`)
})