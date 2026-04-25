import type { Exercise, ExerciseLog } from '../../db/schema'
import { CATEGORY_LABELS, BODY_REGION_LABELS } from '../../db/schema'

const categoryColors: Record<string, string> = {
  mobility: 'bg-blue-100 text-blue-700',
  activation: 'bg-purple-100 text-purple-700',
  strength: 'bg-orange-100 text-orange-700',
  stability: 'bg-indigo-100 text-indigo-700',
}

interface Props {
  exercise: Exercise
  log: ExerciseLog | undefined
  chain?: Exercise[]
  onTap: () => void
}

export function ExerciseLogItem({ exercise, log, chain, onTap }: Props) {
  const isLogged = !!log

  return (
    <div className={['rounded-xl border overflow-hidden',
      isLogged ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200 shadow-sm'
    ].join(' ')}>
      <button
        onClick={onTap}
        className="w-full text-left p-4 active:opacity-80 transition-opacity"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className={['w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0',
              isLogged ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400'
            ].join(' ')}>
              {isLogged ? '✓' : '○'}
            </div>
            <div className="min-w-0">
              <p className={['font-semibold text-sm truncate', isLogged ? 'text-green-800' : 'text-gray-900'].join(' ')}>
                {exercise.name}
              </p>
              <div className="flex gap-1.5 mt-1 flex-wrap">
                <span className={['text-xs font-medium rounded-full px-2 py-0.5', categoryColors[exercise.category] ?? 'bg-gray-100 text-gray-600'].join(' ')}>
                  {CATEGORY_LABELS[exercise.category]}
                </span>
                <span className="text-xs font-medium rounded-full px-2 py-0.5 bg-gray-100 text-gray-600">
                  {BODY_REGION_LABELS[exercise.bodyRegion]}
                </span>
              </div>
              {isLogged ? (
                <p className="text-xs text-green-600 mt-0.5">
                  {log.setsCompleted}×
                  {log.repsPerSet.length > 0 ? log.repsPerSet.join('/') : '—'} reps
                  {log.painLevel > 0 && <span className="ml-1 text-red-500">· Pain {log.painLevel}/10</span>}
                </p>
              ) : (
                <p className="text-xs text-gray-400 mt-0.5">
                  {exercise.defaultSets}×{exercise.defaultRepMin}–{exercise.defaultRepMax}
                  {exercise.defaultHoldSeconds ? ` · ${exercise.defaultHoldSeconds}s hold` : ''}
                </p>
              )}
            </div>
          </div>
          <span className="text-gray-400 ml-2 flex-shrink-0">›</span>
        </div>
      </button>

      {chain && chain.length > 1 && (
        <div className={['border-t px-4 py-2 flex items-center gap-1.5 overflow-x-auto',
          isLogged ? 'border-green-100 bg-green-50/60' : 'border-gray-100 bg-gray-50'
        ].join(' ')}>
          {chain.map((step, i) => (
            <div key={step.id} className="flex items-center gap-1.5 flex-shrink-0">
              {i > 0 && <span className="text-gray-300 text-xs">→</span>}
              <span className={[
                'rounded-full px-2.5 py-0.5 text-xs font-medium',
                step.id === exercise.id
                  ? 'bg-indigo-600 text-white'
                  : step.isActive
                  ? 'bg-green-100 text-green-700'
                  : 'bg-white text-gray-400 border border-gray-200',
              ].join(' ')}>
                {step.name}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
