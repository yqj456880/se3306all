export interface User {
  id: number
  name: string
  fans: number
}

export interface Fan {
  id: number
  name: string
}

/** 统一请求：把 token 塞进 Authorization 头 —— 洞就在这 */
async function request<T>(path: string, token: string | null): Promise<T> {
  const res = await fetch(path, {
    // token 是 null 时，这里拼出来就是 "Bearer null"，后端必然 401
    headers: { Authorization: `Bearer ${token}` },
  })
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