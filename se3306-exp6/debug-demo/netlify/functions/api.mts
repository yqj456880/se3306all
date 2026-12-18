// 线上版 mock 接口：部署到 Netlify 后接管所有 /api/* 请求
// 本地开发时 vite 会把 /api 代理到 server/server.mjs（8787），两边共用 server/mock.mjs
import { handleMock } from '../../server/mock.mjs'

export default async (req: Request) => {
  const url = new URL(req.url)
  const { status, body } = handleMock(url.pathname, req.headers.get('authorization') || '')
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

export const config = {
  path: '/api/*',
}
