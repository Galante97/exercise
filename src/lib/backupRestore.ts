import { exportDB, importDB } from 'dexie-export-import'
import { db } from '../db/db'

export async function exportDatabase(): Promise<void> {
  const blob = await exportDB(db)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `pt-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export async function importDatabase(file: File): Promise<void> {
  await db.delete()
  await db.open()
  await importDB(file)
  window.location.reload()
}
