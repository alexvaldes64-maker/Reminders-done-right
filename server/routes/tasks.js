import { Router } from 'express'
import { v4 as uuid } from 'uuid'
import { read, upsert, remove } from '../services/dataService.js'

const router = Router()

router.get('/', (_, res) => {
  res.json(read('tasks.json'))
})

router.post('/', (req, res) => {
  const task = {
    id: uuid(),
    title: req.body.title,
    status: req.body.status ?? 'todo',
    priority: req.body.priority ?? 3,
    projectId: req.body.projectId ?? null,
    dueDate: req.body.dueDate ?? null,
    estimatedMinutes: req.body.estimatedMinutes ?? null,
    notes: req.body.notes ?? '',
    completedAt: null,
  }
  res.json(upsert('tasks.json', task))
})

router.patch('/:id', (req, res) => {
  const tasks = read('tasks.json')
  const task = tasks.find(t => t.id === req.params.id)
  if (!task) return res.status(404).json({ error: 'Not found' })
  const updates = { ...req.body }
  if (updates.status === 'done' && task.status !== 'done') {
    updates.completedAt = new Date().toISOString()
  }
  res.json(upsert('tasks.json', { ...task, ...updates }))
})

router.delete('/:id', (req, res) => {
  remove('tasks.json', req.params.id)
  res.json({ ok: true })
})

export default router
