import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { db } from '../db/db'
import type { Exercise } from '../db/schema'

export function useExercises() {
  return useQuery({
    queryKey: ['exercises'],
    queryFn: () => db.exercises.toArray(),
  })
}

export function useExercise(id: string | undefined) {
  return useQuery({
    queryKey: ['exercises', id],
    queryFn: () => db.exercises.get(id!),
    enabled: !!id,
  })
}

export function useActiveExercises() {
  return useQuery({
    queryKey: ['exercises', 'active'],
    queryFn: () => db.exercises.where('isActive').equals(1).toArray(),
  })
}

export function useSaveExercise() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (exercise: Exercise) => db.exercises.put(exercise),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['exercises'] }),
  })
}

export function useDeleteExercise() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => db.exercises.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['exercises'] }),
  })
}
