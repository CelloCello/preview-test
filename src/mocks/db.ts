import { Todo } from '../utils/api'

let seq = 1
const store = new Map<string, Todo>()

function nextId() {
  return String(seq++)
}

export const db = {
  all(): Todo[] {
    return Array.from(store.values()).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  },
  create(title: string): Todo {
    const todo: Todo = {
      id: nextId(),
      title,
      completed: false,
      createdAt: new Date().toISOString(),
    }
    store.set(todo.id, todo)
    return todo
  },
  update(id: string, patch: Partial<Pick<Todo, 'title' | 'completed'>>): Todo | undefined {
    const prev = store.get(id)
    if (!prev) return undefined
    const next = { ...prev, ...patch }
    store.set(id, next)
    return next
  },
  delete(id: string): boolean {
    return store.delete(id)
  },
}

