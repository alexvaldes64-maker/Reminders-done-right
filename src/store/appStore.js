import { create } from 'zustand'
import { api } from '../utils/api.js'

export const useAppStore = create((set, get) => ({
  tasks: [],
  projects: [],
  todayLog: null,
  reflections: [],
  loading: false,

  async loadAll() {
    set({ loading: true })
    const [tasks, projects, todayLog, reflections] = await Promise.all([
      api.getTasks(),
      api.getProjects(),
      api.getTodayLog(),
      api.getReflections(),
    ])
    set({ tasks, projects, todayLog, reflections, loading: false })
  },

  async addTask(data) {
    const task = await api.createTask(data)
    set(s => ({ tasks: [...s.tasks, task] }))
    return task
  },

  async updateTask(id, data) {
    const task = await api.updateTask(id, data)
    set(s => ({ tasks: s.tasks.map(t => t.id === id ? task : t) }))
    return task
  },

  async deleteTask(id) {
    await api.deleteTask(id)
    set(s => ({ tasks: s.tasks.filter(t => t.id !== id) }))
  },

  async completeTask(id) {
    await get().updateTask(id, { status: 'done' })
    const log = await api.completeTask(id)
    set({ todayLog: log })
  },

  async addProject(data) {
    const project = await api.createProject(data)
    set(s => ({ projects: [...s.projects, project] }))
    return project
  },

  async updateProject(id, data) {
    const project = await api.updateProject(id, data)
    set(s => ({ projects: s.projects.map(p => p.id === id ? project : p) }))
    return project
  },

  async deleteProject(id) {
    await api.deleteProject(id)
    set(s => ({ projects: s.projects.filter(p => p.id !== id) }))
  },

  async saveTodayLog(data) {
    const log = await api.saveTodayLog(data)
    set({ todayLog: log })
    return log
  },

  async saveReflection(data) {
    const r = await api.saveReflection(data)
    set(s => ({
      reflections: [r, ...s.reflections.filter(x => x.date !== r.date)]
    }))
    return r
  },
}))
