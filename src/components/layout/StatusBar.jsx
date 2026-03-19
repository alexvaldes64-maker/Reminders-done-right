import { useAppStore } from '../../store/appStore.js'
import { todayStr } from '../../utils/dateUtils.js'

export default function StatusBar() {
  const tasks = useAppStore(s => s.tasks)
  const todayLog = useAppStore(s => s.todayLog)
  const reflections = useAppStore(s => s.reflections)

  const today = todayStr()
  const pending = tasks.filter(t => t.status === 'todo' || t.status === 'in_progress').length
  const doneToday = todayLog?.completedTaskIds?.length ?? 0
  const hasReflectionToday = reflections.some(r => r.date === today)

  const streak = (() => {
    let count = 0
    const d = new Date()
    while (true) {
      const ds = d.toISOString().split('T')[0]
      if (!reflections.find(r => r.date === ds)) break
      count++
      d.setDate(d.getDate() - 1)
    }
    return count
  })()

  return (
    <footer style={{
      gridColumn: '1 / 3',
      display: 'flex',
      alignItems: 'center',
      gap: 24,
      padding: '0 20px',
      background: 'var(--bg-surface)',
      borderTop: '1px solid var(--border)',
      fontSize: 11,
      color: 'var(--text-muted)',
      fontFamily: 'var(--font-mono)',
    }}>
      <span>
        <span style={{ color: 'var(--green)' }}>●</span>{' '}Server online
      </span>
      <span>{pending} pending</span>
      <span>{doneToday} done today</span>
      {streak > 0 && (
        <span style={{ color: 'var(--amber)' }}>🔥 {streak}d streak</span>
      )}
      {!hasReflectionToday && (
        <span style={{ color: 'var(--text-muted)' }}>— log your reflection tonight</span>
      )}
    </footer>
  )
}
