import { useState } from 'react'
import { useClaude } from '../../hooks/useClaude.js'
import { useAppStore } from '../../store/appStore.js'
import { timeAgo } from '../../utils/dateUtils.js'
import { renderMarkdown } from '../../utils/markdown.js'

const STATUS_BADGE = {
  active:  { cls: 'badge-active',  label: 'Active' },
  blocked: { cls: 'badge-blocked', label: 'Blocked' },
  paused:  { cls: 'badge-paused',  label: 'Paused' },
  done:    { cls: 'badge-done',    label: 'Done' },
}

function ProjectCard({ project }) {
  const updateProject = useAppStore(s => s.updateProject)
  const { text, streaming, stream } = useClaude()
  const [expanded, setExpanded] = useState(false)

  async function refreshSummary() {
    stream({
      type: 'project_summary',
      message: `Give me a 2-sentence status summary for the project: "${project.title}". ${project.description ? 'Context: ' + project.description : ''}`,
    })
  }

  async function saveSummary() {
    if (text) {
      await updateProject(project.id, {
        aiSummary: text,
        aiSummaryGeneratedAt: new Date().toISOString(),
      })
    }
  }

  const badge = STATUS_BADGE[project.status] ?? STATUS_BADGE.active
  const summary = text || project.aiSummary

  return (
    <div className="card-sm" style={{ borderLeft: `3px solid ${project.color ?? 'var(--accent)'}` }}>
      <div className="flex items-center justify-between gap-2" style={{ marginBottom: 6 }}>
        <div className="flex items-center gap-2">
          <span style={{ fontWeight: 600, fontSize: 13 }}>{project.title}</span>
          <span className={`badge ${badge.cls}`}>{badge.label}</span>
        </div>
        <button
          onClick={refreshSummary}
          disabled={streaming}
          style={{
            fontSize: 11, color: 'var(--text-muted)', cursor: 'pointer',
            padding: '2px 6px', borderRadius: 4, border: '1px solid var(--border)',
            background: 'transparent',
          }}
        >
          {streaming ? '...' : '↺ AI'}
        </button>
      </div>

      {summary && (
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          {summary}
        </div>
      )}

      {text && !streaming && text !== project.aiSummary && (
        <button className="btn btn-ghost text-sm mt-2" style={{ fontSize: 11 }} onClick={saveSummary}>
          Save summary
        </button>
      )}

      {project.aiSummaryGeneratedAt && (
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
          Updated {timeAgo(project.aiSummaryGeneratedAt)}
        </div>
      )}
    </div>
  )
}

export default function ProjectPulse() {
  const projects = useAppStore(s => s.projects)
  const active = projects.filter(p => p.status !== 'done').slice(0, 4)

  return (
    <div className="card" style={{ marginBottom: 20 }}>
      <div className="section-header">
        <h2>Project Pulse</h2>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{active.length} active</span>
      </div>
      {active.length === 0 ? (
        <div className="empty-state">No projects yet. Add one in Projects →</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {active.map(p => <ProjectCard key={p.id} project={p} />)}
        </div>
      )}
    </div>
  )
}
