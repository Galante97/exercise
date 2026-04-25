import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { db } from '../db/db'
import type { SymptomCheckIn } from '../db/schema'
import { todayISO } from '../lib/dateUtils'

export function useSymptomCheckIns() {
  return useQuery({
    queryKey: ['symptoms'],
    queryFn: () => db.symptomCheckIns.orderBy('date').reverse().toArray(),
  })
}

export function useTodaySymptomCheckIn() {
  return useQuery({
    queryKey: ['symptoms', 'today'],
    queryFn: () => db.symptomCheckIns.where('date').equals(todayISO()).first(),
  })
}

export function useSaveSymptomCheckIn() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (checkIn: SymptomCheckIn) => db.symptomCheckIns.put(checkIn),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['symptoms'] }),
  })
}
