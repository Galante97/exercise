import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { db } from '../db/db'
import type { ExerciseLog } from '../db/schema'

export function useExerciseLogs(exerciseId?: string) {
  return useQuery({
    queryKey: ['logs', exerciseId],
    queryFn: async () => {
      if (exerciseId) {
        return db.exerciseLogs.where('exerciseId').equals(exerciseId).reverse().sortBy('date')
      }
      return db.exerciseLogs.orderBy('date').reverse().toArray()
    },
  })
}

export function useLogsForDate(date: string) {
  return useQuery({
    queryKey: ['logs', 'date', date],
    queryFn: () => db.exerciseLogs.where('date').equals(date).toArray(),
  })
}

export function useRecentLogs(exerciseId: string, limit: number) {
  return useQuery({
    queryKey: ['logs', 'recent', exerciseId, limit],
    queryFn: async () => {
      const logs = await db.exerciseLogs
        .where('exerciseId')
        .equals(exerciseId)
        .reverse()
        .sortBy('date')
      return logs.slice(0, limit)
    },
  })
}

export function useSaveLog() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (log: ExerciseLog) => db.exerciseLogs.put(log),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['logs'] }),
  })
}

export function useDeleteLog() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => db.exerciseLogs.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['logs'] }),
  })
}

export function useAllLogsByDate() {
  return useQuery({
    queryKey: ['logs', 'all'],
    queryFn: async () => {
      const all = await db.exerciseLogs.orderBy('date').reverse().toArray()
      const grouped = new Map<string, ExerciseLog[]>()
      for (const log of all) {
        const arr = grouped.get(log.date) ?? []
        arr.push(log)
        grouped.set(log.date, arr)
      }
      return grouped
    },
  })
}
