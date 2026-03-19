import { useState } from 'react'
import { useAppStore } from '../../store/appStore.js'
import { formatDate, isOverdue } from '../../utils/dateUtils.js'

const PRIORITY_COLOR = { 1: 'var(--red)', 2: 'var(--amber)', 3: 'var(--blue)', 4: 'var(--text-muted)' }
const PRIORITY_LABEL = { 1: 'P1', 2: 'P2', 3: 'P3', 4: 'P4' }

function AddTaskForm({ projects, onAdd, onCancel }) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState(3)
  const [projectId, setProjectId] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [estimatedMinutes, setEstimatedMinutes] = useState('')

  async function submit(e) {
    e.preventDefault()
    if (!title.trim()) return
    await onAdd({ title: title.trim(), priority, projectId: projectId || null, dueDate: dueDate || null, estimatedMinutes: estimatedMinutes ? +estimatedMinutes : null })
    setTitle('')
  }

  return (
    <form onSubmit={submit} style={{
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-accent)',
      borderRadius: 'var(--radius)',
      padding: 14,
      marginBottom: 12,
    }}>
      <input
        autoFocus
        className="input"
        placeholder="Task title..."
        value={title}
        onChange={e => setTitle(e.target.value)}
        style={{ marginBottom: 8 }}
      />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <select className="select" value={priority} onChange={e => setPriority(+e.target.value)}>
          <option value={1}>P1 — Critical</option>
          <option value={2}>P2 — High</option>
          <option value={3}>P3 — Medium</option>
          <option value={4}>P4 — Low</option>
        </select>
        <select className="select" value={projectId} onChange={e => setProjectId(e.target.value)}>
          <option value="">No project</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
        <input
          className="input"
          type="date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
          style={{ width: 140 }}
        />
        <input
          className="input"
          type="number"
          placeholder="Est. min"
          value={estimatedMinutes}
          onChange={e => setEstimatedMinutes(e.target.value)}
          style={{ width: 90 }}
        />
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
        <button type="submit" className="btn btn-primary">Add Task</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}

function TaskRow({ task, projects, onComplete, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const project = projects.find(p => p.id === task.projectId)
  const overdue = isOverdue(task.dueDate) && task.status !== 'done'

  async function save() {
    if (title.trim() && title !== task.title) {
      await onUpdate(task.id, { title: title.trim() })
    }
    setEditing(false)
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '9px 12px',
      borderRadius: 'var(--radius)',
      border: '1px solid var(--border)',
      background: 'var(--bg-elevated)',
      opacity: task.status === 'done' ? 0.45 : 1,
      transition: 'var(--transition)',
    }}>
      {/* Priority dot */}
      <div
        className="priority-dot"
        style={{ background: PRIORITY_COLOR[task.priority], cursor: 'pointer', flexShrink: 0 }}
        title={`Priority: ${PRIORITY_LABEL[task.priority]}`}
      />

      {/* Checkbox */}
      <input
        type="checkbox"
        checked={task.status === 'done'}
        onChange={() => task.status !== 'done' && onComplete(task.id)}
        style={{ accentColor: 'var(--accent)', cursor: 'pointer', flexShrink: 0 }}
      />

      {/* Title */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {editing ? (
          <input
            autoFocus
            value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={save}
            onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false) }}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              fontSize: 13,
              fontWeight: 500,
              width: '100%',
              outline: 'none',
            }}
          />
        ) : (
          <span
            style={{
              fontSize: 13,
              fontWeight: 500,
              textDecoration: task.status === 'done' ? 'line-through' : 'none',
              color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text-primary)',
              cursor: 'pointer',
            }}
            onClick={() => setEditing(true)}
          >
            {task.title}
          </span>
        )}

        <div style={{ display: 'flex', gap: 8, marginTop: 2, flexWrap: 'wrap' }}>
          {project && (
            <span style={{
              fontSize: 11, color: project.color ?? 'var(--accent)',
              fontFamily: 'var(--font-mono)',
            }}>
              {project.title}
            </span>
          )}
          {task.dueDate && (
            <span style={{ fontSize: 11, color: overdue ? 'var(--red)' : 'var(--text-muted)' }}>
              {overdue ? '⚠ ' : ''}{formatDate(task.dueDate)}
            </span>
          )}
          {task.estimatedMinutes && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>~{task.estimatedMinutes}m</span>
          )}
        </div>
      </div>

      {/* Status select */}
      <select
        className="select"
        value={task.status}
        onChange={e => onUpdate(task.id, { status: e.target.value })}
        style={{ fontSize: 11, padding: '3px 6px' }}
      >
        <option value="todo">To Do</option>
        <option value="in_progress">In Progress</option>
        <option value="done">Done</option>
        <option value="cancelled">Cancelled</option>
      </select>

      <button
        onClick={() => onDelete(task.id)}
        style={{ color: 'var(--text-muted)', fontSize: 16, padding: '2px 6px', flexShrink: 0 }}
        title="Delete"
      >
        ×
      </button>
    </div>
  )
}

export default function TaskList() {
  const tasks = useAppStore(s => s.tasks)
  const projects = useAppStore(s => s.projects)
  const addTask = useAppStore(s => s.addTask)
  const updateTask = useAppStore(s => s.updateTask)
  const deleteTask = useAppStore(s => s.deleteTask)
  const completeTask = useAppStore(s => s.completeTask)

  const [adding, setAdding] = useState(false)
  const [filter, setFilter] = useState('active')

  const filtered = tasks
    .filter(t => {
      if (filter === 'active') return t.status === 'todo' || t.status === 'in_progress'
      if (filter === 'done') return t.status === 'done'
      return true
    })
    .sort((a, b) => a.priority - b.priority || a.title.localeCompare(b.title))

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1>Tasks</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <select className="select" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="active">Active</option>
            <option value="done">Done</option>
            <option value="all">All</option>
          </select>
          <button className="btn btn-primary" onClick={() => setAdding(true)}>
            + Add Task
          </button>
        </div>
      </div>

      {adding && (
        <AddTaskForm
          projects={projects}
          onAdd={async (data) => { await addTask(data); setAdding(false) }}
          onCancel={() => setAdding(false)}
        />
      )}

      {filtered.length === 0 ? (
        <div className="empty-state">
          {filter === 'active' ? 'No active tasks. Hit + Add Task to get started.' : 'Nothing here.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {filtered.map(task => (
            <TaskRow
              key={task.id}
              task={task}
              projects={projects}
              onComplete={completeTask}
              onDelete={deleteTask}
              onUpdate={updateTask}
            />
          ))}
        </div>
      )}

      <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-muted)' }}>
        {tasks.filter(t => t.status === 'todo' || t.status === 'in_progress').length} active ·{' '}
        {tasks.filter(t => t.status === 'done').length} done
      </div>
    </div>
  )
}
