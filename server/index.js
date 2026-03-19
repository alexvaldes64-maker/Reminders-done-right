import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import tasksRouter from './routes/tasks.js'
import projectsRouter from './routes/projects.js'
import planningRouter from './routes/planning.js'
import reflectionsRouter from './routes/reflections.js'
import claudeRouter from './routes/claude.js'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.use('/api/tasks', tasksRouter)
app.use('/api/projects', projectsRouter)
app.use('/api/planning', planningRouter)
app.use('/api/reflections', reflectionsRouter)
app.use('/api/claude', claudeRouter)

app.get('/api/health', (_, res) => res.json({ ok: true }))

app.listen(PORT, () => {
  console.log(`Productivity OS server running on http://localhost:${PORT}`)
})
