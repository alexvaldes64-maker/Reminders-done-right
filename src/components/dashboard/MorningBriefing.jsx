import { useState } from 'react'
import { useClaude } from '../../hooks/useClaude.js'
import { useAppStore } from '../../store/appStore.js'
import { renderMarkdown } from '../../utils/markdown.js'

export default function MorningBriefing() {
  const todayLog = useAppStore(s => s.todayLog)
  const saveTodayLog = useAppStore(s => s.saveTodayLog)
  const [energy, setEnergy] = useState(todayLog?.energyLevel ?? 7)
  const [intention, setIntention] = useState(todayLog?.intention ?? '')
  const { text, streaming, error, stream } = useClaude()

  const briefingText = text || todayLog?.briefing || ''

  async function generate() {
    await saveTodayLog({ energyLevel: energy, intention })
    stream({ type: 'morning_briefing' })
  }

  async function saveBriefing() {
    if (text) await saveTodayLog({ briefing: text })
  }

  const hasBriefing = briefingText.length > 0

  return (
    <div className="card" style={{ marginBottom: 20 }}>
      <div className="section-header">
        <h2>Morning Briefing</h2>
        {hasBriefing && !streaming && (
          <button className="btn btn-ghost text-sm" onClick={() => stream({ type: 'morning_briefing' })}>
            ↺ Regenerate
          </button>
        )}
      </div>

      {!hasBriefing && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
              Energy level: <strong style={{ color: 'var(--text-primary)' }}>{energy}/10</strong>
            </label>
            <input
              type="range" min={1} max={10} value={energy}
              onChange={e => setEnergy(+e.target.value)}
              style={{ width: '100%', accentColor: 'var(--accent)' }}
            />
          </div>
          <input
            className="input"
            placeholder="Today's intention (optional)..."
            value={intention}
            onChange={e => setIntention(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && generate()}
            style={{ marginBottom: 12 }}
          />
          <button className="btn btn-primary" onClick={generate} disabled={streaming}>
            {streaming ? '⟳ Generating...' : '✦ Generate Morning Brief'}
          </button>
        </div>
      )}

      {streaming && !briefingText && (
        <div className="animate-pulse" style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          Claude is thinking...
        </div>
      )}

      {briefingText && (
        <div className="fade-in">
          <div
            className="prose"
            style={{ fontSize: 13 }}
            dangerouslySetInnerHTML={{ __html: renderMarkdown(briefingText) }}
          />
          {text && !streaming && (
            <button className="btn btn-ghost text-sm mt-3" onClick={saveBriefing}>
              ✓ Save briefing
            </button>
          )}
        </div>
      )}

      {error && (
        <div style={{ color: 'var(--red)', fontSize: 12, marginTop: 8 }}>
          Error: {error}
        </div>
      )}
    </div>
  )
}
