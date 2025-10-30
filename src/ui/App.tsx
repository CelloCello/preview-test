import { useEffect, useMemo, useState } from 'react'
import { Todo, createTodo, deleteTodo, listTodos, updateTodo } from '../utils/api'

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [text, setText] = useState('')

  useEffect(() => {
    let mounted = true
    listTodos()
      .then((data) => {
        if (mounted) setTodos(data)
      })
      .catch((e) => setError(e?.message ?? String(e)))
      .finally(() => setLoading(false))
    return () => {
      mounted = false
    }
  }, [])

  const remaining = useMemo(() => todos.filter((t) => !t.completed).length, [todos])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const title = text.trim()
    if (!title) return
    setText('')
    const optimistic: Todo = {
      id: `tmp-${Date.now()}`,
      title,
      completed: false,
      createdAt: new Date().toISOString()
    }
    setTodos((t) => [optimistic, ...t])
    try {
      const created = await createTodo({ title })
      setTodos((t) => [created, ...t.filter((x) => x.id !== optimistic.id)])
    } catch (e: any) {
      setTodos((t) => t.filter((x) => x.id !== optimistic.id))
      setError(e?.message ?? String(e))
    }
  }

  async function toggle(todo: Todo) {
    const next = { ...todo, completed: !todo.completed }
    setTodos((t) => t.map((x) => (x.id === todo.id ? next : x)))
    try {
      await updateTodo(todo.id, { completed: next.completed })
    } catch (e: any) {
      setTodos((t) => t.map((x) => (x.id === todo.id ? todo : x)))
      setError(e?.message ?? String(e))
    }
  }

  async function remove(todo: Todo) {
    const prev = todos
    setTodos((t) => t.filter((x) => x.id !== todo.id))
    try {
      await deleteTodo(todo.id)
    } catch (e: any) {
      setTodos(prev)
      setError(e?.message ?? String(e))
    }
  }

  async function rename(todo: Todo, title: string) {
    const trimmed = title.trim()
    if (!trimmed || trimmed === todo.title) return
    const next = { ...todo, title: trimmed }
    setTodos((t) => t.map((x) => (x.id === todo.id ? next : x)))
    try {
      await updateTodo(todo.id, { title: trimmed })
    } catch (e: any) {
      setTodos((t) => t.map((x) => (x.id === todo.id ? todo : x)))
      setError(e?.message ?? String(e))
    }
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={{ margin: 0 }}>PR Preview To‑Do</h1>
        <p style={{ margin: '4px 0 0', color: '#666' }}>
          預設 API 指向 https://examples.com/api，PR 預覽時以 MSW + mockDB 取代
        </p>
      </header>

      <form onSubmit={handleAdd} style={styles.addForm as any}>
        <input
          aria-label="新增待辦"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="輸入待辦事項..."
          style={styles.input as any}
        />
        <button type="submit" style={styles.addBtn as any}>
          新增
        </button>
      </form>

      {loading && <div>載入中...</div>}
      {error && (
        <div role="alert" style={{ color: '#b00', marginBottom: 12 }}>
          {error}
        </div>
      )}

      <ul style={styles.list as any}>
        {todos.map((t) => (
          <li key={t.id} style={styles.item as any}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
              <input type="checkbox" checked={t.completed} onChange={() => toggle(t)} />
              <EditableText
                text={t.title}
                onSave={(v) => rename(t, v)}
                style={{ textDecoration: t.completed ? 'line-through' : undefined }}
              />
            </label>
            <button onClick={() => remove(t)} style={styles.deleteBtn as any}>
              刪除
            </button>
          </li>
        ))}
      </ul>

      <footer style={{ marginTop: 20, color: '#555' }}>尚有 {remaining} 個未完成</footer>
    </div>
  )
}

function EditableText({ text, onSave, style }: { text: string; onSave: (v: string) => void; style?: React.CSSProperties }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(text)
  useEffect(() => setValue(text), [text])
  if (!editing) {
    return (
      <span onDoubleClick={() => setEditing(true)} style={{ cursor: 'text', flex: 1, ...style }}>
        {text}
      </span>
    )
  }
  return (
    <input
      autoFocus
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => {
        setEditing(false)
        onSave(value)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          ;(e.target as HTMLInputElement).blur()
        } else if (e.key === 'Escape') {
          setValue(text)
          setEditing(false)
        }
      }}
      style={{ flex: 1, padding: '6px 8px', fontSize: 16 }}
    />
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: 720,
    margin: '40px auto',
    padding: 16,
    fontFamily:
      "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Noto Sans, Ubuntu, Cantarell, Helvetica Neue, Arial, 'Apple Color Emoji', 'Segoe UI Emoji'",
  },
  header: { marginBottom: 16 },
  addForm: { display: 'flex', gap: 8, marginBottom: 16 },
  input: { flex: 1, padding: '8px 10px', fontSize: 16, border: '1px solid #ccc', borderRadius: 6 },
  addBtn: { padding: '8px 12px', fontSize: 16, borderRadius: 6, background: '#111827', color: 'white', border: 0 },
  list: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    border: '1px solid #e5e7eb',
    borderRadius: 8,
    background: 'white',
  },
  deleteBtn: { border: '1px solid #ddd', padding: '6px 10px', borderRadius: 6, background: '#fff' },
}

