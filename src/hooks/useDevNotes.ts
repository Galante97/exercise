import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { db } from '../db/db'
import type { DevNote } from '../db/schema'

export function useDevNotes() {
  return useQuery({
    queryKey: ['devNotes'],
    queryFn: () => db.devNotes.orderBy('createdAt').reverse().toArray(),
  })
}

export function useSaveDevNote() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (note: DevNote) => db.devNotes.put(note),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['devNotes'] }),
  })
}

export function useDeleteDevNote() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => db.devNotes.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['devNotes'] }),
  })
}
