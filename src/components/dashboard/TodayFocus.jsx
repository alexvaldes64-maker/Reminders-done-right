import { useAppStore } from '../../store/appStore.js'

const PRIORITY_COLOR = { 1: 'var(--red)', 2: 'var(--amber)', 3: 'var(--blue)', 4: 'var(--text-muted)' }
const PRIORITY_LABEL = { 1: 'Critical', 2: 'High', 3: 'Medium', 4: 'Low' }

export default function TodayFocus() {
  const tasks = useAppStore(s => s.tasks)
  const todayLog = useAppStore(s => s.todayLog)
  const completeTask = useAppStore(s => s.completeTask)

  const completedIds = new Set(todayLog?.completedTaskIds ?? [])
  const topTasks = tasks
    .filter(t => t.status !== 'done' && t.status !== 'cancelled')
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 3)

  if (topTasks.length === 0) {
    return (
      <div className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ marginBottom: 12 }}>Today's Focus</h2>
        <div className="empty-state">No tasks yet. Add some in Tasks →</div>
      </div>
    )
  }

  return (
    <div className="card" style={{ marginBottom: 20 }}>
      <div className="section-header">
        <h2>Today's Focus</h2>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Top {topTasks.length}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {topTasks.map((task, i) => {
          const done = completedIds.has(task.id)
          return (
            <div
              key={task.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                background: 'var(--bg-elevated)',
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border)',
                opacity: done ? 0.5 : 1,
                transition: 'var(--transition)',
              }}
            >
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', minWidth: 14 }}>
                {i + 1}
              </span>
              <div
                className="priority-dot"
                style={{ background: PRIORITY_COLOR[task.priority] ?? 'var(--text-muted)' }}
              />
              <span style={{
                flex: 1,
                fontSize: 13,
                fontWeight: 500,
                textDecoration: done ? 'line-through' : 'none',
                color: done ? 'var(--text-muted)' : 'var(--text-primary)',
              }}>
                {task.title}
              </span>
              {task.estimatedMinutes && (
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  ~{task.estimatedMinutes}m
                </span>
              )}
              {!done && (
                <button
                  className="btn btn-ghost"
                  style={{ padding: '3px 8px', fontSize: 11 }}
                  onClick={() => completeTask(task.id)}
                >
                  Done
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
