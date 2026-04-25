import { Link } from 'react-router-dom'
import type { Exercise } from '../../db/schema'
import type { ProgressionStatus } from '../../lib/progression'
import { Card } from '../ui/Card'

interface Props {
  statusMap: Map<string, ProgressionStatus>
  exercises: Exercise[]
}

export function ProgressionAlertsCard({ statusMap, exercises }: Props) {
  const exerciseMap = new Map(exercises.map((e) => [e.id, e]))
  const readyIds = Array.from(statusMap.entries())
    .filter(([, s]) => s.status === 'ready')
    .map(([id]) => id)

  if (readyIds.length === 0) return null

  return (
    <Card className="border-green-200 bg-green-50">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-green-600">
            <CheckCircleIcon />
          </span>
          <p className="text-sm font-semibold text-green-800">
            {readyIds.length} exercise{readyIds.length !== 1 ? 's' : ''} ready to progress
          </p>
        </div>
        <Link to="/progression" className="text-xs font-medium text-green-700 underline">
          Review
        </Link>
      </div>
      <ul className="space-y-1">
        {readyIds.map((id) => {
          const ex = exerciseMap.get(id)
          const next = ex?.nextExerciseId ? exerciseMap.get(ex.nextExerciseId) : null
          return (
            <li key={id} className="text-sm text-green-700">
              <span className="font-medium">{ex?.name}</span>
              {next && <span className="text-green-600"> → {next.name}</span>}
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function CheckCircleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  )
}
