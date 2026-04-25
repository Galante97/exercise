import { useQuery } from '@tanstack/react-query'
import { db } from '../db/db'

export function useProgressionRules() {
  return useQuery({
    queryKey: ['progressionRules'],
    queryFn: () => db.progressionRules.toArray(),
  })
}
