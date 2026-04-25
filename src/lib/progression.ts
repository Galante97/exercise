import type { Exercise, ExerciseLog, ProgressionRule } from '../db/schema'

export type ProgressionStatus =
  | { status: 'ready'; reason: string }
  | { status: 'almost'; sessionsCompleted: number; sessionsRequired: number }
  | { status: 'blocked'; reason: string }
  | { status: 'no_rule' }
  | { status: 'no_next' }

export function computeProgressionStatus(
  exercise: Exercise,
  rule: ProgressionRule | undefined,
  recentLogs: ExerciseLog[]
): ProgressionStatus {
  if (!exercise.nextExerciseId) return { status: 'no_next' }
  if (!rule) return { status: 'no_rule' }

  if (rule.blockIfPainLogged) {
    const painLog = recentLogs.find((l) => l.painLevel > 0)
    if (painLog) {
      return { status: 'blocked', reason: `Pain logged on ${painLog.date} (level ${painLog.painLevel}/10)` }
    }
  }

  // Group logs by date — one session per calendar day
  const sessionsByDate = new Map<string, ExerciseLog[]>()
  for (const log of recentLogs) {
    const existing = sessionsByDate.get(log.date) ?? []
    sessionsByDate.set(log.date, [...existing, log])
  }

  let successfulSessions = 0
  for (const [, logs] of sessionsByDate) {
    const allSuccessful = logs.every((l) => l.completedSuccessfully)
    const maxReps = Math.max(...logs.flatMap((l) => l.repsPerSet))
    const maxHold = Math.max(...logs.flatMap((l) => l.holdSecondsPerSet ?? [0]))
    const metTarget =
      maxReps >= rule.targetTopRangeRequired || maxHold >= rule.targetTopRangeRequired
    if (allSuccessful && metTarget) successfulSessions++
  }

  if (successfulSessions >= rule.requiredSuccessfulSessions) {
    return {
      status: 'ready',
      reason: `${successfulSessions} successful sessions at target range`,
    }
  }

  return {
    status: 'almost',
    sessionsCompleted: successfulSessions,
    sessionsRequired: rule.requiredSuccessfulSessions,
  }
}
