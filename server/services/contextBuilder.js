import { read } from './dataService.js'

const BASE_SYSTEM = `You are the user's Personal Productivity OS assistant. You have full, real-time context of their active projects, tasks, and daily logs.

Your rules:
- Never be generic. Always reference specific projects and tasks by name.
- Be direct, concise, and actionable. No fluff.
- Respond in clean markdown.
- When prioritizing, think in terms of highest-leverage actions — what moves the needle most today.
- For morning briefings: lead with a crisp "Today's Focus" section, then insights, then time suggestions.
- For reflections: be honest, look for patterns, surface one key insight.
- For chat: answer directly. You know their full context — use it.`

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

function formatDate() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
}

export async function buildContext(type) {
  const today = todayStr()
  const tasks = read('tasks.json')
  const projects = read('projects.json')
  const logs = read('daily-logs.json')
  const reflections = read('reflections.json')

  const todayLog = logs.find(l => l.date === today)
  const pendingTasks = tasks.filter(t => t.status !== 'done' && t.status !== 'cancelled')
  const completedTodayIds = new Set(todayLog?.completedTaskIds ?? [])
  const completedToday = tasks.filter(t => completedTodayIds.has(t.id))
  const activeProjects = projects.filter(p => p.status !== 'done')
  const recentReflections = reflections
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)

  const projectMap = Object.fromEntries(projects.map(p => [p.id, p.title]))

  let extraContext = `## Context: ${formatDate()}\n`

  if (todayLog?.energyLevel) {
    extraContext += `**Energy Level:** ${todayLog.energyLevel}/10\n`
  }
  if (todayLog?.intention) {
    extraContext += `**Today's Intention:** ${todayLog.intention}\n`
  }

  if (todayLog?.calendarEvents?.length) {
    extraContext += `\n## Calendar Events Today\n`
    for (const ev of todayLog.calendarEvents) {
      extraContext += `- ${ev.time ?? ''} — ${ev.title} ${ev.duration ? `(${ev.duration})` : ''}\n`
    }
  }

  if (activeProjects.length) {
    extraContext += `\n## Active Projects (${activeProjects.length})\n`
    for (const p of activeProjects) {
      extraContext += `- **${p.title}** [${p.status}]${p.description ? ` — ${p.description}` : ''}\n`
      if (p.aiSummary) extraContext += `  > ${p.aiSummary}\n`
    }
  }

  const priorityLabel = { 1: 'P1-Critical', 2: 'P2-High', 3: 'P3-Medium', 4: 'P4-Low' }
  const todayTasks = pendingTasks
    .filter(t => !t.dueDate || t.dueDate <= today)
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 10)

  if (todayTasks.length) {
    extraContext += `\n## Pending Tasks (top ${todayTasks.length})\n`
    for (const t of todayTasks) {
      const proj = t.projectId ? ` [${projectMap[t.projectId] ?? '?'}]` : ''
      const est = t.estimatedMinutes ? ` ~${t.estimatedMinutes}min` : ''
      extraContext += `- [${priorityLabel[t.priority] ?? 'P3'}]${proj} ${t.title}${est}\n`
    }
  }

  if (completedToday.length) {
    extraContext += `\n## Completed Today (${completedToday.length})\n`
    for (const t of completedToday) {
      extraContext += `- ✓ ${t.title}\n`
    }
  }

  if (recentReflections.length) {
    extraContext += `\n## Recent Reflections\n`
    for (const r of recentReflections) {
      const wins = r.wins?.join(', ') || 'none logged'
      const blockers = r.blockers?.join(', ') || 'none'
      extraContext += `- **${r.date}**: wins: ${wins}. blockers: ${blockers}. energy: ${r.energyEnd ?? '?'}/10\n`
    }
  }

  // Add type-specific extra context
  if (type === 'morning_briefing') {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    const yesterdayLog = logs.find(l => l.date === yesterday)
    if (yesterdayLog?.completedTaskIds?.length) {
      const yesterdayDone = tasks.filter(t => yesterdayLog.completedTaskIds.includes(t.id))
      if (yesterdayDone.length) {
        extraContext += `\n## Yesterday's Completed Tasks\n`
        for (const t of yesterdayDone) {
          extraContext += `- ✓ ${t.title}\n`
        }
      }
    }
  }

  return { systemPrompt: BASE_SYSTEM, extraContext }
}
