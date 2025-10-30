import { http, HttpResponse } from 'msw'
import { db } from './db'

const BASE = 'https://examples.com/api'

export const handlers = [
  http.get(`${BASE}/todos`, async () => {
    return HttpResponse.json(db.all())
  }),

  http.post(`${BASE}/todos`, async ({ request }) => {
    const { title } = (await request.json()) as { title?: string }
    if (!title || !title.trim()) {
      return HttpResponse.json({ message: 'title is required' }, { status: 400 })
    }
    const todo = db.create(title.trim())
    return HttpResponse.json(todo, { status: 201 })
  }),

  http.put(`${BASE}/todos/:id`, async ({ params, request }) => {
    const id = String(params.id)
    const patch = (await request.json()) as { title?: string; completed?: boolean }
    const updated = db.update(id, {
      title: patch.title?.trim() ?? undefined,
      completed: typeof patch.completed === 'boolean' ? patch.completed : undefined,
    })
    if (!updated) return HttpResponse.json({ message: 'not found' }, { status: 404 })
    return HttpResponse.json(updated)
  }),

  http.delete(`${BASE}/todos/:id`, async ({ params }) => {
    const id = String(params.id)
    const ok = db.delete(id)
    if (!ok) return HttpResponse.json({ message: 'not found' }, { status: 404 })
    return HttpResponse.json({ ok: true })
  }),
]

