import { Router } from 'express'
import { streamResponse } from '../services/claudeService.js'
import { buildContext } from '../services/contextBuilder.js'

const router = Router()

router.post('/stream', async (req, res) => {
  const { type, message, history = [] } = req.body

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  try {
    const { systemPrompt, extraContext } = await buildContext(type)
    const fullSystem = systemPrompt + '\n\n' + extraContext

    const messages = [
      ...history,
      { role: 'user', content: message || defaultMessage(type) }
    ]

    await streamResponse(fullSystem, messages, (chunk) => {
      res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`)
    })

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`)
  } catch (err) {
    console.error('Claude stream error:', err)
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`)
  } finally {
    res.end()
  }
})

function defaultMessage(type) {
  switch (type) {
    case 'morning_briefing': return 'Generate my morning briefing. Analyze my goals, tasks, and calendar, then give me a focused plan for today.'
    case 'reflection_insight': return 'Review my day and give me a concise insight about patterns, wins, and what to improve tomorrow.'
    case 'project_summary': return 'Give me a brief, honest status summary for this project.'
    default: return 'How can I help?'
  }
}

export default router
