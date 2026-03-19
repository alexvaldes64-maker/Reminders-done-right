const BASE = '/api'

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`)
  return res.json()
}

export const api = {
  // Tasks
  getTasks: () => req('/tasks'),
  createTask: (data) => req('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (id, data) => req(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteTask: (id) => req(`/tasks/${id}`, { method: 'DELETE' }),

  // Projects
  getProjects: () => req('/projects'),
  createProject: (data) => req('/projects', { method: 'POST', body: JSON.stringify(data) }),
  updateProject: (id, data) => req(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteProject: (id) => req(`/projects/${id}`, { method: 'DELETE' }),

  // Planning
  getTodayLog: () => req('/planning/today'),
  saveTodayLog: (data) => req('/planning/today', { method: 'POST', body: JSON.stringify(data) }),
  completeTask: (taskId) => req('/planning/today/complete-task', { method: 'PATCH', body: JSON.stringify({ taskId }) }),

  // Reflections
  getReflections: () => req('/reflections'),
  getTodayReflection: () => req('/reflections/today'),
  saveReflection: (data) => req('/reflections', { method: 'POST', body: JSON.stringify(data) }),
  updateReflection: (id, data) => req(`/reflections/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
}

// SSE streaming helper
export function streamClaude({ type, message, history = [], onChunk, onDone, onError }) {
  fetch('/api/claude/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, message, history }),
  }).then(async (res) => {
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop()
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const data = JSON.parse(line.slice(6))
          if (data.error) { onError?.(data.error); return }
          if (data.done) { onDone?.(); return }
          if (data.text) onChunk(data.text)
        } catch {}
      }
    }
  }).catch(onError)
}
