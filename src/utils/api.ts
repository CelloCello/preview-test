export type Todo = {
  id: string
  title: string
  completed: boolean
  createdAt: string
}

const BASE = 'https://examples.com/api'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  })
  if (!res.ok) {
    const msg = await res.text()
    throw new Error(msg || `Request failed: ${res.status}`)
  }
  return (await res.json()) as T
}

export async function listTodos(): Promise<Todo[]> {
  return request<Todo[]>('/todos')
}

export async function createTodo(input: { title: string }): Promise<Todo> {
  return request<Todo>('/todos', {
    method: 'POST',
    body: JSON.stringify({ title: input.title })
  })
}

export async function updateTodo(id: string, patch: Partial<Pick<Todo, 'title' | 'completed'>>): Promise<Todo> {
  return request<Todo>(`/todos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(patch)
  })
}

export async function deleteTodo(id: string): Promise<{ ok: true }> {
  return request<{ ok: true }>(`/todos/${id}`, { method: 'DELETE' })
}

