import { Drawer } from 'vaul'
import { Link } from 'react-router-dom'
import type { Exercise } from '../../db/schema'
import { CATEGORY_LABELS, BODY_REGION_LABELS, COMPENSATION_FLAG_LABELS } from '../../db/schema'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import type { ProgressionStatus } from '../../lib/progression'

interface Props {
  exercise: Exercise | null
  allExercises: Exercise[]
  progressionStatus?: ProgressionStatus
  open: boolean
  onClose: () => void
}

export function ExerciseDetailSheet({ exercise, allExercises, progressionStatus, open, onClose }: Props) {
  if (!exercise) return null

  const exerciseMap = new Map(allExercises.map((e) => [e.id, e]))
  const prevEx = exercise.previousExerciseId ? exerciseMap.get(exercise.previousExerciseId) : null
  const nextEx = exercise.nextExerciseId ? exerciseMap.get(exercise.nextExerciseId) : null

  return (
    <Drawer.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl max-h-[90dvh] flex flex-col max-w-lg mx-auto">
          <div className="flex-shrink-0 w-10 h-1.5 bg-gray-300 rounded-full mx-auto mt-3 mb-2" />
          <div className="overflow-y-auto flex-1 px-4 pb-8 pt-2">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{exercise.name}</h2>
                <div className="flex gap-1.5 mt-1 flex-wrap">
                  <Badge label={CATEGORY_LABELS[exercise.category]} color="indigo" />
                  <Badge label={BODY_REGION_LABELS[exercise.bodyRegion]} />
                  <Badge label={`Level ${exercise.difficultyLevel}`} color="gray" />
                  <Badge label={exercise.isActive ? 'Active' : 'Inactive'} color={exercise.isActive ? 'green' : 'gray'} />
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {exercise.videoUrl && (
                  <button
                    onClick={() => window.open(exercise.videoUrl, '_blank')}
                    className="text-xs text-indigo-600 font-medium px-2 py-1 bg-indigo-50 rounded-lg"
                  >
                    ▶ Watch demo
                  </button>
                )}
                <Link to={`/library/${exercise.id}/edit`} onClick={onClose}>
                  <Button variant="ghost" size="sm">Edit</Button>
                </Link>
              </div>
            </div>

            {/* Progression chain */}
            {(prevEx || nextEx) && (
              <div className="bg-gray-50 rounded-xl p-3 mb-4">
                <p className="text-xs font-medium text-gray-500 mb-2">Progression Chain</p>
                <div className="flex items-center gap-2 flex-wrap">
                  {prevEx && (
                    <span className="text-sm text-gray-500 bg-white rounded-lg px-2.5 py-1 border border-gray-200">
                      {prevEx.name}
                    </span>
                  )}
                  {prevEx && <span className="text-gray-400">→</span>}
                  <span className="text-sm font-semibold text-indigo-700 bg-indigo-50 rounded-lg px-2.5 py-1 border border-indigo-200">
                    {exercise.name}
                  </span>
                  {nextEx && <span className="text-gray-400">→</span>}
                  {nextEx && (
                    <span className="text-sm text-gray-500 bg-white rounded-lg px-2.5 py-1 border border-gray-200">
                      {nextEx.name}
                    </span>
                  )}
                </div>
                {progressionStatus && (
                  <div className="mt-2">
                    <ProgressionStatusPill status={progressionStatus} />
                  </div>
                )}
              </div>
            )}

            {/* Default prescription */}
            <div className="bg-gray-50 rounded-xl p-3 mb-4">
              <p className="text-xs font-medium text-gray-500 mb-2">Default Rx</p>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-lg font-bold text-gray-900">{exercise.defaultSets}</p>
                  <p className="text-xs text-gray-500">Sets</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900">{exercise.defaultRepMin}–{exercise.defaultRepMax}</p>
                  <p className="text-xs text-gray-500">Reps</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900">{exercise.defaultResistanceType ?? '—'}</p>
                  <p className="text-xs text-gray-500">Resistance</p>
                </div>
              </div>
              {exercise.defaultHoldSeconds && (
                <p className="text-sm text-gray-600 mt-2 text-center">{exercise.defaultHoldSeconds}s hold</p>
              )}
            </div>

            {/* Description */}
            {exercise.description && (
              <div className="mb-4">
                <p className="text-xs font-medium text-gray-500 mb-1">About</p>
                <p className="text-sm text-gray-700">{exercise.description}</p>
              </div>
            )}

            {/* Cues */}
            {exercise.cues.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-medium text-gray-500 mb-1">Cues</p>
                <ul className="space-y-1">
                  {exercise.cues.map((cue, i) => (
                    <li key={i} className="flex gap-2 text-sm text-gray-700">
                      <span className="text-indigo-400 font-bold flex-shrink-0">·</span>
                      {cue}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Warnings */}
            {exercise.warnings.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-medium text-red-500 mb-1">Watch out</p>
                <ul className="space-y-1">
                  {exercise.warnings.map((w, i) => (
                    <li key={i} className="flex gap-2 text-sm text-red-700">
                      <span className="flex-shrink-0">⚠</span>
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Notes */}
            {exercise.notes && (
              <div className="mb-4">
                <p className="text-xs font-medium text-gray-500 mb-1">Notes</p>
                <p className="text-sm text-gray-700 italic">"{exercise.notes}"</p>
              </div>
            )}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}

function ProgressionStatusPill({ status }: { status: ProgressionStatus }) {
  if (status.status === 'ready') {
    return <span className="text-xs font-medium text-green-700 bg-green-100 rounded-full px-2 py-0.5">Ready to progress</span>
  }
  if (status.status === 'almost') {
    return (
      <span className="text-xs font-medium text-yellow-700 bg-yellow-100 rounded-full px-2 py-0.5">
        {status.sessionsCompleted}/{status.sessionsRequired} sessions
      </span>
    )
  }
  if (status.status === 'blocked') {
    return <span className="text-xs font-medium text-red-700 bg-red-100 rounded-full px-2 py-0.5">Blocked — pain logged</span>
  }
  return null
}

// satisfy import
void COMPENSATION_FLAG_LABELS
