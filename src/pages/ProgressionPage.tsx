import { useState } from 'react'
import { PageHeader } from '../components/ui/PageHeader'
import { ChainProgressionCard } from '../components/progression/ChainProgressionCard'
import { ProgressionStatusCard } from '../components/progression/ProgressionStatusCard'
import { AdvanceProgressionModal } from '../components/progression/AdvanceProgressionModal'
import { useExercises, useSaveExercise } from '../hooks/useExercises'
import { useProgressionStatus } from '../hooks/useProgressionStatus'
import { buildChains } from '../lib/chains'
import { useQueryClient } from '@tanstack/react-query'
import type { Exercise } from '../db/schema'
import type { ProgressionStatus } from '../lib/progression'

interface ChainGroup {
  chain: Exercise[]
  activeExercise: Exercise
  nextExercise: Exercise | null
  status: ProgressionStatus
}

export function ProgressionPage() {
  const { data: exercises = [] } = useExercises()
  const { data: statusMap = new Map() } = useProgressionStatus()
  const saveExercise = useSaveExercise()
  const qc = useQueryClient()

  const [advancePair, setAdvancePair] = useState<{ current: Exercise; next: Exercise } | null>(null)

  const exerciseMap = new Map(exercises.map((e) => [e.id, e]))
  const chainMap = buildChains(exercises)

  // Build one group per chain (keyed by chain root)
  const chainGroups: ChainGroup[] = exercises
    .filter((e) => !e.previousExerciseId) // roots only
    .reduce<ChainGroup[]>((acc, root) => {
      const chain = chainMap.get(root.id) ?? [root]
      const activeExercise = chain.find((e) => e.isActive)
      if (!activeExercise) return acc
      const nextExercise = activeExercise.nextExerciseId
        ? exerciseMap.get(activeExercise.nextExerciseId) ?? null
        : null
      const status = statusMap.get(activeExercise.id) ?? { status: 'no_rule' as const }
      acc.push({ chain, activeExercise, nextExercise, status })
      return acc
    }, [])

  // Standalones: active exercises with no chain links at all
  const standalones = exercises.filter(
    (e) => e.isActive && !e.previousExerciseId && !e.nextExerciseId
  )

  const handleAdvance = async () => {
    if (!advancePair) return
    const { current, next } = advancePair
    await saveExercise.mutateAsync({ ...current, isActive: false })
    await saveExercise.mutateAsync({ ...next, isActive: true })
    qc.invalidateQueries({ queryKey: ['progressionStatus'] })
    setAdvancePair(null)
  }

  const onAdvanceClick = (exercise: Exercise) => {
    const next = exercise.nextExerciseId ? exerciseMap.get(exercise.nextExerciseId) : null
    if (!next) return
    setAdvancePair({ current: exercise, next })
  }

  const isEmpty = chainGroups.length === 0 && standalones.length === 0

  return (
    <div>
      <PageHeader title="Progression" subtitle="Your active chains" />
      <div className="px-4 space-y-3 pb-4">
        {isEmpty && (
          <p className="text-sm text-gray-400 text-center py-12">
            No active progressions yet. Log sessions to see readiness here.
          </p>
        )}

        {chainGroups.map((group) => (
          <ChainProgressionCard
            key={group.activeExercise.id}
            group={group}
            onAdvance={() => onAdvanceClick(group.activeExercise)}
          />
        ))}

        {standalones.length > 0 && (
          <div className="pt-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Standalone</p>
            <div className="space-y-3">
              {standalones.map((ex) => (
                <ProgressionStatusCard
                  key={ex.id}
                  exercise={ex}
                  nextExercise={null}
                  status={statusMap.get(ex.id) ?? { status: 'no_rule' }}
                  onAdvance={() => onAdvanceClick(ex)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <AdvanceProgressionModal
        current={advancePair?.current ?? null}
        next={advancePair?.next ?? null}
        open={!!advancePair}
        onConfirm={handleAdvance}
        onCancel={() => setAdvancePair(null)}
      />
    </div>
  )
}
