import { Router } from 'express'
import { read, write } from '../services/dataService.js'

const router = Router()

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

router.get('/today', (_, res) => {
  const today = todayStr()
  const logs = read('daily-logs.json')
  const log = logs.find(l => l.date === today) ?? null
  res.json(log)
})

router.post('/today', (req, res) => {
  const today = todayStr()
  const logs = read('daily-logs.json')
  const idx = logs.findIndex(l => l.date === today)
  const existing = idx >= 0 ? logs[idx] : { date: today, completedTaskIds: [] }
  const updated = { ...existing, ...req.body }
  if (idx >= 0) logs[idx] = updated
  else logs.push(updated)
  write('daily-logs.json', logs)
  res.json(updated)
})

router.patch('/today/complete-task', (req, res) => {
  const today = todayStr()
  const logs = read('daily-logs.json')
  const idx = logs.findIndex(l => l.date === today)
  if (idx < 0) return res.status(404).json({ error: 'No log for today' })
  const ids = new Set(logs[idx].completedTaskIds ?? [])
  ids.add(req.body.taskId)
  logs[idx].completedTaskIds = [...ids]
  write('daily-logs.json', logs)
  res.json(logs[idx])
})

export default router
