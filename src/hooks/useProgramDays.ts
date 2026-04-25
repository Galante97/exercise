import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { db } from '../db/db'
import type { ProgramDay } from '../db/schema'

export function useProgramDays() {
  return useQuery({
    queryKey: ['programDays'],
    queryFn: () => db.programDays.toArray(),
  })
}

export function useProgramDay(id: string | undefined) {
  return useQuery({
    queryKey: ['programDays', id],
    queryFn: () => db.programDays.get(id!),
    enabled: !!id,
  })
}

export function useSaveProgramDay() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (day: ProgramDay) => db.programDays.put(day),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['programDays'] }),
  })
}
