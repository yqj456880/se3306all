// mock 接口的核心逻辑，本地 node 服务（server.mjs）和 Netlify Function 共用
// 只有带上 Authorization: Bearer demo-token-abc 才放行，否则一律 401
export const TOKEN = 'demo-token-abc'

const fans = Array.from({ length: 5000 }, (_, i) => ({
  id: i + 1,
  name: '粉丝' + (i + 1),
}))

/** 根据路径和 Authorization 头返回 { status, body } */
export function handleMock(path, auth = '') {
  if (path === '/api/login') {
    return { status: 200, body: { token: TOKEN } }
  }

  if (path.startsWith('/api/')) {
    if (auth !== `Bearer ${TOKEN}`) {
      // 特意把收到的值回显出来，便于在 Network 的 Response 里对照
      return { status: 401, body: { message: '未授权：收到的 Authorization 是「' + auth + '」' } }
    }
  }

  if (path === '/api/user/42') {
    return { status: 200, body: { id: 42, name: '李雷', fans: 5000 } }
  }
  if (path === '/api/user/42/fans') {
    return { status: 200, body: fans }
  }

  return { status: 404, body: { message: 'not found' } }
}
