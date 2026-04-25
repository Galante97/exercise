import { useState } from 'react'
import { PageHeader } from '../components/ui/PageHeader'
import { ProgressionStatusCard } from '../components/progression/ProgressionStatusCard'
import { AdvanceProgressionModal } from '../components/progression/AdvanceProgressionModal'
import { useExercises, useSaveExercise } from '../hooks/useExercises'
import { useProgressionStatus } from '../hooks/useProgressionStatus'
import { useQueryClient } from '@tanstack/react-query'
import type { Exercise } from '../db/schema'

export function ProgressionPage() {
  const { data: exercises = [] } = useExercises()
  const { data: statusMap = new Map() } = useProgressionStatus()
  const saveExercise = useSaveExercise()
  const qc = useQueryClient()

  const [advancePair, setAdvancePair] = useState<{ current: Exercise; next: Exercise } | null>(null)

  const exerciseMap = new Map(exercises.map((e) => [e.id, e]))

  const activeWithNext = exercises.filter((e) => e.isActive && e.nextExerciseId)

  const ready = activeWithNext.filter((e) => statusMap.get(e.id)?.status === 'ready')
  const almost = activeWithNext.filter((e) => statusMap.get(e.id)?.status === 'almost')
  const blocked = activeWithNext.filter((e) => statusMap.get(e.id)?.status === 'blocked')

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

  const Section = ({ title, ids, color }: { title: string; ids: Exercise[]; color: string }) => {
    if (ids.length === 0) return null
    return (
      <div>
        <p className={['text-xs font-semibold uppercase tracking-wide mb-2', color].join(' ')}>{title}</p>
        <div className="space-y-3">
          {ids.map((ex) => (
            <ProgressionStatusCard
              key={ex.id}
              exercise={ex}
              nextExercise={ex.nextExerciseId ? exerciseMap.get(ex.nextExerciseId) ?? null : null}
              status={statusMap.get(ex.id) ?? { status: 'no_rule' }}
              onAdvance={() => onAdvanceClick(ex)}
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Progression" subtitle="Your advancement readiness" />
      <div className="px-4 space-y-6 pb-4">
        {ready.length === 0 && almost.length === 0 && blocked.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-12">
            No exercises with active progressions yet. Log sessions to see readiness here.
          </p>
        )}
        <Section title="Ready to progress" ids={ready} color="text-green-600" />
        <Section title="Almost ready" ids={almost} color="text-yellow-600" />
        <Section title="Blocked" ids={blocked} color="text-red-600" />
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
