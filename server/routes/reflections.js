import { Router } from 'express'
import { v4 as uuid } from 'uuid'
import { read, upsert } from '../services/dataService.js'

const router = Router()

router.get('/', (_, res) => {
  const reflections = read('reflections.json')
  res.json(reflections.sort((a, b) => b.date.localeCompare(a.date)))
})

router.get('/today', (_, res) => {
  const today = new Date().toISOString().split('T')[0]
  const reflections = read('reflections.json')
  res.json(reflections.find(r => r.date === today) ?? null)
})

router.post('/', (req, res) => {
  const today = new Date().toISOString().split('T')[0]
  const existing = read('reflections.json').find(r => r.date === today)
  const reflection = {
    id: existing?.id ?? uuid(),
    date: today,
    wins: req.body.wins ?? [],
    blockers: req.body.blockers ?? [],
    energyEnd: req.body.energyEnd ?? null,
    mood: req.body.mood ?? '',
    rawNotes: req.body.rawNotes ?? '',
    aiInsight: req.body.aiInsight ?? null,
  }
  res.json(upsert('reflections.json', reflection))
})

router.patch('/:id', (req, res) => {
  const reflections = read('reflections.json')
  const r = reflections.find(r => r.id === req.params.id)
  if (!r) return res.status(404).json({ error: 'Not found' })
  res.json(upsert('reflections.json', { ...r, ...req.body }))
})

export default router
