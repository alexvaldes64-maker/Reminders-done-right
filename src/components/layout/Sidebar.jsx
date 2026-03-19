import { NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { currentTime, formatFullDate } from '../../utils/dateUtils.js'
import { useAppStore } from '../../store/appStore.js'

const NAV = [
  { to: '/dashboard',  icon: '⌂', label: 'Dashboard' },
  { to: '/tasks',      icon: '✓', label: 'Tasks' },
  { to: '/projects',   icon: '◈', label: 'Projects' },
  { to: '/reflection', icon: '◎', label: 'Reflection' },
  { to: '/chat',       icon: '⬡', label: 'Chat' },
]

export default function Sidebar() {
  const [time, setTime] = useState(currentTime())
  const tasks = useAppStore(s => s.tasks)
  const pending = tasks.filter(t => t.status === 'todo' || t.status === 'in_progress').length

  useEffect(() => {
    const id = setInterval(() => setTime(currentTime()), 10000)
    return () => clearInterval(id)
  }, [])

  return (
    <aside style={{
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      padding: '20px 0',
      gridRow: '1 / 3',
    }}>
      {/* Brand */}
      <div style={{ padding: '0 20px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: '-0.3px', color: 'var(--text-primary)' }}>
          Productivity OS
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
          {time}
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 12px' }}>
        {NAV.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 10px',
              borderRadius: 'var(--radius)',
              fontSize: 13,
              fontWeight: 500,
              marginBottom: 2,
              color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
              background: isActive ? 'var(--bg-elevated)' : 'transparent',
              transition: 'var(--transition)',
            })}
          >
            <span style={{ fontSize: 14, opacity: 0.8 }}>{icon}</span>
            {label}
            {label === 'Tasks' && pending > 0 && (
              <span style={{
                marginLeft: 'auto',
                background: 'var(--accent)',
                color: '#fff',
                fontSize: 10,
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: 10,
              }}>{pending}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Date */}
      <div style={{ padding: '16px 20px 0', borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>
          {formatFullDate()}
        </div>
      </div>
    </aside>
  )
}
