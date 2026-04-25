import { useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import type { ExerciseLog, LogDraft } from '../db/schema'
import { useProgramDay } from '../hooks/useProgramDays'
import { useExercises } from '../hooks/useExercises'
import { useLogsForDate, useSaveLog } from '../hooks/useExerciseLogs'
import { ExerciseLogItem } from '../components/workout/ExerciseLogItem'
import { LoggingSheet } from '../components/workout/LoggingSheet'
import { PageHeader } from '../components/ui/PageHeader'
import { todayISO } from '../lib/dateUtils'
import { buildChains } from '../lib/chains'

export function WorkoutPage() {
  const { dayId } = useParams<{ dayId: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const adhocIds: string[] | undefined = (location.state as { exerciseIds?: string[] } | null)?.exerciseIds

  const { data: day } = useProgramDay(adhocIds ? undefined : dayId)
  const { data: allExercises = [] } = useExercises()
  const { data: todayLogs = [] } = useLogsForDate(todayISO())
  const saveLog = useSaveLog()

  const [activeExerciseId, setActiveExerciseId] = useState<string | null>(null)

  const exerciseMap = new Map(allExercises.map((e) => [e.id, e]))
  const logMap = new Map(todayLogs.map((l) => [l.exerciseId, l]))
  const chainMap = buildChains(allExercises)

  const assignedExercises = adhocIds
    ? adhocIds.map((id) => exerciseMap.get(id)).filter(Boolean) as typeof allExercises
    : (day?.assignedExercises ?? []).map((id) => exerciseMap.get(id)).filter(Boolean) as typeof allExercises

  const pageTitle = adhocIds ? 'Quick Session' : (day?.name ?? '')
  const pageNotes = adhocIds ? undefined : day?.notes

  const activeExercise = activeExerciseId ? exerciseMap.get(activeExerciseId) ?? null : null

  const doneCount = assignedExercises.filter((e) => logMap.has(e.id)).length
  const total = assignedExercises.length

  const handleSave = async (draft: LogDraft) => {
    const log: ExerciseLog = {
      id: crypto.randomUUID(),
      date: todayISO(),
      exerciseId: draft.exerciseId,
      setsCompleted: draft.sets.filter((s) => s.completed).length || draft.sets.length,
      repsPerSet: draft.sets.map((s) => s.reps ?? 0),
      holdSecondsPerSet: draft.sets.some((s) => s.holdSeconds)
        ? draft.sets.map((s) => s.holdSeconds ?? 0)
        : undefined,
      weight: draft.sets[0]?.weight ?? undefined,
      bandLevel: draft.sets[0]?.bandLevel ?? undefined,
      painLevel: draft.painLevel,
      sorenessLevel: draft.sorenessLevel,
      compensationFlags: draft.compensationFlags,
      notes: draft.notes,
      completedSuccessfully: draft.completedSuccessfully,
    }
    await saveLog.mutateAsync(log)

    const idx = assignedExercises.findIndex((e) => e.id === draft.exerciseId)
    const nextIncomplete = assignedExercises.find((e, i) => i > idx && !logMap.has(e.id))
    if (nextIncomplete) {
      setActiveExerciseId(nextIncomplete.id)
    } else {
      setActiveExerciseId(null)
    }
  }

  const isLoading = !adhocIds && !day
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <p className="text-gray-400">Loading…</p>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title={pageTitle}
        subtitle={`${doneCount}/${total} completed`}
        right={
          <button onClick={() => navigate('/workout')} className="text-gray-400 text-sm font-medium">
            Done
          </button>
        }
      />

      {pageNotes && (
        <p className="px-4 text-sm text-gray-500 mb-4 italic">{pageNotes}</p>
      )}

      <div className="px-4 space-y-3 pb-4">
        {assignedExercises.map((ex) => (
          <ExerciseLogItem
            key={ex.id}
            exercise={ex}
            log={logMap.get(ex.id)}
            chain={chainMap.get(ex.id)}
            onTap={() => setActiveExerciseId(ex.id)}
          />
        ))}

        {doneCount === total && total > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
            <p className="text-green-700 font-semibold">All exercises logged!</p>
            <p className="text-xs text-green-600 mt-1">Great session.</p>
          </div>
        )}
      </div>

      <LoggingSheet
        exercise={activeExercise}
        open={!!activeExerciseId}
        onClose={() => setActiveExerciseId(null)}
        onSave={handleSave}
      />
    </div>
  )
}
