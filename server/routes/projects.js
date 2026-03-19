import { Router } from 'express'
import { v4 as uuid } from 'uuid'
import { read, upsert, remove } from '../services/dataService.js'

const router = Router()

router.get('/', (_, res) => {
  res.json(read('projects.json'))
})

router.post('/', (req, res) => {
  const project = {
    id: uuid(),
    title: req.body.title,
    status: req.body.status ?? 'active',
    color: req.body.color ?? '#6366f1',
    description: req.body.description ?? '',
    aiSummary: null,
    aiSummaryGeneratedAt: null,
  }
  res.json(upsert('projects.json', project))
})

router.patch('/:id', (req, res) => {
  const projects = read('projects.json')
  const project = projects.find(p => p.id === req.params.id)
  if (!project) return res.status(404).json({ error: 'Not found' })
  res.json(upsert('projects.json', { ...project, ...req.body }))
})

router.delete('/:id', (req, res) => {
  remove('projects.json', req.params.id)
  res.json({ ok: true })
})

export default router
