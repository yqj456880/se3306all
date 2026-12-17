export interface User {
  id: number
  name: string
  fans: number
}

export interface Fan {
  id: number
  name: string
}

/**
 * 构造鉴权头：仅当 token 存在时才携带 Authorization
 * 修复点：避免 token 为 null 时拼出 "Bearer null"
 */
function authHeaders(token: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {}
}

/** 统一请求：安全携带 token，并统一处理 401 登录失效 */
async function request<T>(path: string, token: string | null): Promise<T> {
  // 未登录时不发注定失败的请求，直接按登录失效处理
  if (!token) {
    throw new Error('登录状态已失效，请重新登录')
  }

  const res = await fetch(path, {
    headers: authHeaders(token),
  })

  // 收到 401 说明 token 失效：清除本地 token，并按登录失效处理
  if (res.status === 401) {
    localStorage.removeItem('token')
    throw new Error('登录状态已失效，请重新登录')
  }

  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText}`)
  }

  return res.json() as Promise<T>
}

export async function getUser(id: number): Promise<User> {
  const token = localStorage.getItem('token')

  // ▼ 第 3 步就在这里：右键这一行 → Add conditional breakpoint → id === 42
  //   断住之后，鼠标悬停 token，会看到 null —— 这就是 401 的根因
  if (id === 42) {
    // 故意留空：只为了让断点有个自然的落点
  }

  return request<User>(`/api/user/${id}`, token)
}

export async function getFans(id: number): Promise<Fan[]> {
  const token = localStorage.getItem('token')
  return request<Fan[]>(`/api/user/${id}/fans`, token)
}