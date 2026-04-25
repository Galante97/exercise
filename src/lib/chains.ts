import type { Exercise } from '../db/schema'

export function buildChains(exercises: Exercise[]): Map<string, Exercise[]> {
  const map = new Map(exercises.map((e) => [e.id, e]))
  const chainMap = new Map<string, Exercise[]>()

  for (const ex of exercises) {
    if (ex.previousExerciseId) continue

    const chain: Exercise[] = [ex]
    let current = ex
    while (current.nextExerciseId) {
      const next = map.get(current.nextExerciseId)
      if (!next) break
      chain.push(next)
      current = next
    }

    for (const member of chain) {
      chainMap.set(member.id, chain)
    }
  }

  return chainMap
}
