import { useQuery } from '@tanstack/react-query'
import { db } from '../db/db'
import { computeProgressionStatus } from '../lib/progression'
import type { ProgressionStatus } from '../lib/progression'

export function useProgressionStatus() {
  return useQuery({
    queryKey: ['progressionStatus'],
    queryFn: async () => {
      const [exercises, rules, allLogs] = await Promise.all([
        db.exercises.toArray(),
        db.progressionRules.toArray(),
        db.exerciseLogs.toArray(),
      ])

      const ruleMap = new Map(rules.map((r) => [r.id, r]))
      const result = new Map<string, ProgressionStatus>()

      for (const exercise of exercises) {
        if (!exercise.isActive || !exercise.nextExerciseId) continue
        const rule = exercise.progressionRuleId ? ruleMap.get(exercise.progressionRuleId) : undefined
        const limit = rule ? rule.requiredSuccessfulSessions * 2 : 6
        const exerciseLogs = allLogs
          .filter((l) => l.exerciseId === exercise.id)
          .sort((a, b) => b.date.localeCompare(a.date))
          .slice(0, limit)

        result.set(exercise.id, computeProgressionStatus(exercise, rule, exerciseLogs))
      }

      return result
    },
  })
}
