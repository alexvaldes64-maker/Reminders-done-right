import { useState, useEffect } from 'react'
import { useAppStore } from '../../store/appStore.js'
import { useClaude } from '../../hooks/useClaude.js'
import { renderMarkdown } from '../../utils/markdown.js'
import { api } from '../../utils/api.js'

function BulletEditor({ label, items, onChange, placeholder }) {
  const [input, setInput] = useState('')

  function add() {
    const v = input.trim()
    if (v) { onChange([...items, v]); setInput('') }
  }

  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>{label}</label>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 6 }}>
        {items.map((item, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <span style={{ color: 'var(--accent)' }}>•</span>
            <span style={{ flex: 1 }}>{item}</span>
            <button
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              style={{ color: 'var(--text-muted)', fontSize: 14 }}
            >×</button>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input
          className="input"
          placeholder={placeholder}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())}
          style={{ flex: 1 }}
        />
        <button className="btn btn-ghost" onClick={add} style={{ padding: '7px 12px' }}>+</button>
      </div>
    </div>
  )
}

export default function ReflectionForm() {
  const reflections = useAppStore(s => s.reflections)
  const saveReflection = useAppStore(s => s.saveReflection)
  const { text: insightText, streaming, stream } = useClaude()

  const today = new Date().toISOString().split('T')[0]
  const existing = reflections.find(r => r.date === today)

  const [wins, setWins] = useState(existing?.wins ?? [])
  const [blockers, setBlockers] = useState(existing?.blockers ?? [])
  const [energyEnd, setEnergyEnd] = useState(existing?.energyEnd ?? 7)
  const [mood, setMood] = useState(existing?.mood ?? '')
  const [rawNotes, setRawNotes] = useState(existing?.rawNotes ?? '')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (existing) {
      setWins(existing.wins ?? [])
      setBlockers(existing.blockers ?? [])
      setEnergyEnd(existing.energyEnd ?? 7)
      setMood(existing.mood ?? '')
      setRawNotes(existing.rawNotes ?? '')
    }
  }, [existing?.id])

  async function handleSave() {
    const reflection = await saveReflection({ wins, blockers, energyEnd, mood, rawNotes })
    setSaved(true)
    // Generate AI insight
    stream({
      type: 'reflection_insight',
      message: `Analyze today's reflection:
Wins: ${wins.join(', ') || 'none'}
Blockers: ${blockers.join(', ') || 'none'}
Energy end: ${energyEnd}/10
Mood: ${mood || 'not set'}
Notes: ${rawNotes || 'none'}

Give me one honest, specific insight about today. What pattern do you see? What should I do differently tomorrow?`,
      onDone: async () => {
        // Will be saved when user clicks save insight
      }
    })
  }

  async function saveInsight() {
    if (insightText && existing) {
      await api.updateReflection(existing.id, { aiInsight: insightText })
    }
  }

  const insight = insightText || existing?.aiInsight

  return (
    <div>
      <h1 style={{ marginBottom: 8 }}>Evening Reflection</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24 }}>
        3 minutes to close your day with intention.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>
        <div className="card">
          <BulletEditor
            label="Wins today"
            items={wins}
            onChange={setWins}
            placeholder="What went well? (Enter to add)"
          />
          <BulletEditor
            label="Blockers / friction"
            items={blockers}
            onChange={setBlockers}
            placeholder="What slowed you down?"
          />

          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
              End energy: <strong style={{ color: 'var(--text-primary)' }}>{energyEnd}/10</strong>
            </label>
            <input
              type="range" min={1} max={10} value={energyEnd}
              onChange={e => setEnergyEnd(+e.target.value)}
              style={{ width: '100%', accentColor: 'var(--accent)' }}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Mood</label>
            <select className="select w-full" value={mood} onChange={e => setMood(e.target.value)}>
              <option value="">— select —</option>
              <option value="energized">Energized</option>
              <option value="focused">Focused</option>
              <option value="scattered">Scattered</option>
              <option value="tired">Tired</option>
              <option value="frustrated">Frustrated</option>
              <option value="accomplished">Accomplished</option>
            </select>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Raw notes (optional)</label>
            <textarea
              className="input"
              placeholder="Anything else on your mind..."
              value={rawNotes}
              onChange={e => setRawNotes(e.target.value)}
              rows={3}
            />
          </div>

          <button
            className="btn btn-primary w-full"
            onClick={handleSave}
            disabled={streaming}
            style={{ justifyContent: 'center' }}
          >
            {streaming ? '⟳ Getting AI insight...' : saved ? '✓ Saved — Regenerate Insight' : '✦ Save & Get AI Insight'}
          </button>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: 14 }}>AI Insight</h2>
          {!insight && !streaming && (
            <div className="empty-state">
              Save your reflection to get a personalized insight from Claude.
            </div>
          )}
          {streaming && !insight && (
            <div className="animate-pulse" style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              Analyzing your day...
            </div>
          )}
          {insight && (
            <div className="fade-in">
              <div
                className="prose"
                style={{ fontSize: 13 }}
                dangerouslySetInnerHTML={{ __html: renderMarkdown(insight) }}
              />
              {insightText && !streaming && (
                <button className="btn btn-ghost text-sm mt-3" onClick={saveInsight}>
                  ✓ Save insight
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {reflections.length > 1 && (
        <div style={{ marginTop: 32 }}>
          <h2 style={{ marginBottom: 14 }}>Recent Reflections</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {reflections.slice(0, 5).map(r => (
              <div key={r.id} className="card-sm" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>{r.date}</span>
                <div style={{ flex: 1 }}>
                  {r.wins?.length > 0 && (
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      ✓ {r.wins.slice(0, 2).join(' · ')}
                    </div>
                  )}
                  {r.blockers?.length > 0 && (
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      ⚠ {r.blockers.slice(0, 1).join(', ')}
                    </div>
                  )}
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
                  ⚡{r.energyEnd}/10
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
