import { useState } from 'react'
import { useAppStore } from '../../store/appStore.js'
import { timeAgo } from '../../utils/dateUtils.js'

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#ef4444']
const STATUS_BADGE = {
  active:  { cls: 'badge-active',  label: 'Active' },
  blocked: { cls: 'badge-blocked', label: 'Blocked' },
  paused:  { cls: 'badge-paused',  label: 'Paused' },
  done:    { cls: 'badge-done',    label: 'Done' },
}

function AddProjectForm({ onAdd, onCancel }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [status, setStatus] = useState('active')

  async function submit(e) {
    e.preventDefault()
    if (!title.trim()) return
    await onAdd({ title: title.trim(), description, color, status })
  }

  return (
    <form onSubmit={submit} className="card" style={{ marginBottom: 16, border: '1px solid var(--border-accent)' }}>
      <h2 style={{ marginBottom: 14 }}>New Project</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input className="input" placeholder="Project name..." value={title} onChange={e => setTitle(e.target.value)} autoFocus />
        <textarea className="input" placeholder="Description (optional)..." value={description} onChange={e => setDescription(e.target.value)} rows={2} />
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select className="select" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
            <option value="paused">Paused</option>
          </select>
          <div style={{ display: 'flex', gap: 6 }}>
            {COLORS.map(c => (
              <div
                key={c}
                onClick={() => setColor(c)}
                style={{
                  width: 18, height: 18, borderRadius: '50%', background: c, cursor: 'pointer',
                  border: c === color ? '2px solid white' : '2px solid transparent',
                }}
              />
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" className="btn btn-primary">Create Project</button>
          <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </form>
  )
}

function ProjectCard({ project, tasks, onUpdate, onDelete }) {
  const projectTasks = tasks.filter(t => t.projectId === project.id)
  const done = projectTasks.filter(t => t.status === 'done').length
  const total = projectTasks.length
  const badge = STATUS_BADGE[project.status] ?? STATUS_BADGE.active

  return (
    <div className="card" style={{ borderLeft: `3px solid ${project.color}` }}>
      <div className="flex items-center justify-between gap-3" style={{ marginBottom: 8 }}>
        <div className="flex items-center gap-2">
          <span style={{ fontWeight: 600, fontSize: 15 }}>{project.title}</span>
          <span className={`badge ${badge.cls}`}>{badge.label}</span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <select
            className="select"
            value={project.status}
            onChange={e => onUpdate(project.id, { status: e.target.value })}
            style={{ fontSize: 11, padding: '3px 6px' }}
          >
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
            <option value="paused">Paused</option>
            <option value="done">Done</option>
          </select>
          <button
            onClick={() => onDelete(project.id)}
            style={{ color: 'var(--text-muted)', fontSize: 16, padding: '2px 6px' }}
          >
            ×
          </button>
        </div>
      </div>

      {project.description && (
        <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>{project.description}</p>
      )}

      {project.aiSummary && (
        <p style={{ fontSize: 12, color: 'var(--text-secondary)', fontStyle: 'italic', marginBottom: 8, borderLeft: '2px solid var(--border-accent)', paddingLeft: 8 }}>
          {project.aiSummary}
        </p>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {total > 0 && (
          <>
            <div style={{ flex: 1, height: 4, background: 'var(--bg-hover)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(done / total) * 100}%`, background: project.color, borderRadius: 2 }} />
            </div>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              {done}/{total} tasks
            </span>
          </>
        )}
        {!total && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>No tasks yet</span>}
        {project.updatedAt && (
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{timeAgo(project.updatedAt)}</span>
        )}
      </div>
    </div>
  )
}

export default function ProjectsView() {
  const projects = useAppStore(s => s.projects)
  const tasks = useAppStore(s => s.tasks)
  const addProject = useAppStore(s => s.addProject)
  const updateProject = useAppStore(s => s.updateProject)
  const deleteProject = useAppStore(s => s.deleteProject)

  const [adding, setAdding] = useState(false)

  async function handleDelete(id) {
    if (confirm('Delete this project?')) await deleteProject(id)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1>Projects</h1>
        <button className="btn btn-primary" onClick={() => setAdding(true)}>+ New Project</button>
      </div>

      {adding && (
        <AddProjectForm
          onAdd={async (data) => { await addProject(data); setAdding(false) }}
          onCancel={() => setAdding(false)}
        />
      )}

      {projects.length === 0 ? (
        <div className="empty-state">No projects yet. Create your first one.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {projects.map(p => (
            <ProjectCard
              key={p.id}
              project={p}
              tasks={tasks}
              onUpdate={updateProject}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}
