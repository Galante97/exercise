import type { Exercise } from '../../db/schema'
import type { ProgressionStatus } from '../../lib/progression'
import { Card } from '../ui/Card'

interface Props {
  exercise: Exercise
  nextExercise: Exercise | null
  status: ProgressionStatus
  onAdvance: () => void
}

export function ProgressionStatusCard({ exercise, nextExercise, status, onAdvance }: Props) {
  if (status.status === 'no_next' || status.status === 'no_rule') return null

  return (
    <Card className={statusCardClass(status)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <StatusDot status={status} />
            <p className="font-semibold text-sm text-gray-900">{exercise.name}</p>
          </div>
          {nextExercise && (
            <p className="text-xs text-gray-500 ml-5">
              Next: <span className="font-medium text-gray-700">{nextExercise.name}</span>
            </p>
          )}
          <div className="ml-5 mt-1.5">
            <StatusMessage status={status} />
          </div>
        </div>
        {status.status === 'ready' && (
          <button
            onClick={onAdvance}
            className="flex-shrink-0 bg-green-600 text-white text-xs font-semibold rounded-lg px-3 py-2 active:bg-green-700"
          >
            Advance ↑
          </button>
        )}
      </div>
    </Card>
  )
}

function statusCardClass(status: ProgressionStatus): string {
  if (status.status === 'ready') return 'border-green-200'
  if (status.status === 'almost') return 'border-yellow-200'
  if (status.status === 'blocked') return 'border-red-200'
  return ''
}

function StatusDot({ status }: { status: ProgressionStatus }) {
  const color =
    status.status === 'ready' ? 'bg-green-500' :
    status.status === 'almost' ? 'bg-yellow-400' :
    status.status === 'blocked' ? 'bg-red-500' : 'bg-gray-300'
  return <span className={['w-2.5 h-2.5 rounded-full flex-shrink-0 mt-0.5', color].join(' ')} />
}

function StatusMessage({ status }: { status: ProgressionStatus }) {
  if (status.status === 'ready') {
    return <p className="text-xs text-green-700">{status.reason}</p>
  }
  if (status.status === 'almost') {
    return (
      <p className="text-xs text-yellow-700">
        {status.sessionsCompleted}/{status.sessionsRequired} sessions completed
      </p>
    )
  }
  if (status.status === 'blocked') {
    return <p className="text-xs text-red-700">{status.reason}</p>
  }
  return null
}
