import type { Exercise } from '../../db/schema'
import { CATEGORY_LABELS, BODY_REGION_LABELS } from '../../db/schema'
import { Badge } from '../ui/Badge'
import type { ProgressionStatus } from '../../lib/progression'

const categoryColors = {
  mobility: 'blue',
  activation: 'purple',
  strength: 'orange',
  stability: 'indigo',
} as const

interface Props {
  exercise: Exercise
  progressionStatus?: ProgressionStatus
  chain?: Exercise[]
  onClick: () => void
  onChainExerciseClick?: (ex: Exercise) => void
}

export function ExerciseCard({ exercise, progressionStatus, chain, onClick, onChainExerciseClick }: Props) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <button
        onClick={onClick}
        className="w-full text-left p-4 active:bg-gray-50 transition-colors"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className={['text-xs font-medium rounded-full px-2 py-0.5',
                exercise.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
              ].join(' ')}>
                {exercise.isActive ? 'Active' : 'Inactive'}
              </span>
              <Badge label={CATEGORY_LABELS[exercise.category]} color={categoryColors[exercise.category]} />
              <Badge label={BODY_REGION_LABELS[exercise.bodyRegion]} />
            </div>
            <p className="font-semibold text-gray-900 text-sm">{exercise.name}</p>
            {exercise.description && (
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">{exercise.description}</p>
            )}
          </div>
          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            {progressionStatus?.status === 'ready' && (
              <span className="text-xs font-medium text-green-600 bg-green-50 rounded-full px-2 py-0.5">
                Ready ↑
              </span>
            )}
            <span className="text-xs text-gray-400">
              {exercise.defaultSets}×{exercise.defaultRepMin}–{exercise.defaultRepMax}
            </span>
          </div>
        </div>
      </button>

      {chain && chain.length > 1 && (
        <div className="border-t border-gray-100 px-4 py-2.5 bg-gray-50 flex items-center gap-1.5 overflow-x-auto">
          {chain.map((step, i) => (
            <div key={step.id} className="flex items-center gap-1.5 flex-shrink-0">
              {i > 0 && <span className="text-gray-300 text-xs">→</span>}
              <button
                onClick={() => onChainExerciseClick?.(step)}
                className={[
                  'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                  step.id === exercise.id
                    ? 'bg-indigo-600 text-white'
                    : step.isActive
                    ? 'bg-green-100 text-green-700'
                    : 'bg-white text-gray-500 border border-gray-200',
                ].join(' ')}
              >
                {step.name}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
