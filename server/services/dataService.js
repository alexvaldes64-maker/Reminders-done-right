import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = join(__dirname, '../data')

const DEFAULTS = {
  'tasks.json': [],
  'projects.json': [],
  'daily-logs.json': [],
  'reflections.json': []
}

function filePath(name) {
  return join(DATA_DIR, name)
}

export function read(name) {
  const fp = filePath(name)
  if (!existsSync(fp)) {
    write(name, DEFAULTS[name] ?? [])
    return DEFAULTS[name] ?? []
  }
  try {
    return JSON.parse(readFileSync(fp, 'utf-8'))
  } catch {
    return DEFAULTS[name] ?? []
  }
}

export function write(name, data) {
  writeFileSync(filePath(name), JSON.stringify(data, null, 2), 'utf-8')
}

export function findById(name, id) {
  return read(name).find(item => item.id === id) ?? null
}

export function upsert(name, item) {
  const items = read(name)
  const idx = items.findIndex(i => i.id === item.id)
  if (idx >= 0) {
    items[idx] = { ...items[idx], ...item, updatedAt: new Date().toISOString() }
  } else {
    items.push({ ...item, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
  }
  write(name, items)
  return idx >= 0 ? items[idx] : items[items.length - 1]
}

export function remove(name, id) {
  const items = read(name).filter(i => i.id !== id)
  write(name, items)
}
