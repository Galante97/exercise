import Dexie from 'dexie'
import type { Table } from 'dexie'
import type { Exercise, ExerciseLog, ProgressionRule, ProgramDay, SymptomCheckIn, DevNote } from './schema'
import { seedRules, seedExercises, seedProgramDays, seedLogs } from './seed'

class RehabTrackerDB extends Dexie {
  exercises!: Table<Exercise>
  progressionRules!: Table<ProgressionRule>
  exerciseLogs!: Table<ExerciseLog>
  programDays!: Table<ProgramDay>
  symptomCheckIns!: Table<SymptomCheckIn>
  devNotes!: Table<DevNote>

  constructor() {
    super('RehabTrackerDB')
    this.version(1).stores({
      exercises: 'id, category, bodyRegion, isActive',
      progressionRules: 'id',
      exerciseLogs: 'id, date, exerciseId, [date+exerciseId]',
      programDays: 'id',
      symptomCheckIns: 'id, date',
    })
    this.version(2).stores({
      exercises: 'id, category, bodyRegion, isActive',
      progressionRules: 'id',
      exerciseLogs: 'id, date, exerciseId, [date+exerciseId]',
      programDays: 'id',
      symptomCheckIns: 'id, date',
      devNotes: 'id, createdAt',
    })
  }
}

export const db = new RehabTrackerDB()

db.on('populate', async () => {
  await db.progressionRules.bulkAdd(seedRules)
  await db.exercises.bulkAdd(seedExercises)
  await db.programDays.bulkAdd(seedProgramDays)
  await db.exerciseLogs.bulkAdd(seedLogs)
})
