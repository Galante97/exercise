import type { Exercise } from '../../db/schema'
import type { ProgressionStatus } from '../../lib/progression'
import { Card } from '../ui/Card'

interface ChainGroup {
  chain: Exercise[]
  activeExercise: Exercise
  nextExercise: Exercise | null
  status: ProgressionStatus
}

interface Props {
  group: ChainGroup
  onAdvance: () => void
}

export function ChainProgressionCard({ group, onAdvance }: Props) {
  const { chain, activeExercise, nextExercise, status } = group

  return (
    <Card className={statusBorderClass(status)}>
      {/* Chain strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-3 border-b border-gray-100">
        {chain.map((step, i) => (
          <div key={step.id} className="flex items-center gap-1.5 flex-shrink-0">
            {i > 0 && <span className="text-gray-300 text-xs">→</span>}
            <span
              className={[
                'rounded-full px-2.5 py-1 text-xs font-medium',
                step.id === activeExercise.id
                  ? 'bg-indigo-600 text-white'
                  : step.isActive
                  ? 'bg-green-100 text-green-700'
                  : 'bg-white text-gray-400 border border-gray-200',
              ].join(' ')}
            >
              {step.name}
            </span>
          </div>
        ))}
      </div>

      {/* Status row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <StatusDot status={status} />
            <p className="font-semibold text-sm text-gray-900">{activeExercise.name}</p>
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

function statusBorderClass(status: ProgressionStatus): string {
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
