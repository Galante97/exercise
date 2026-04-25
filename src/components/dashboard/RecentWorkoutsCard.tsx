import { Link } from 'react-router-dom'
import type { ExerciseLog, Exercise } from '../../db/schema'
import { Card } from '../ui/Card'
import { formatDisplayDate } from '../../lib/dateUtils'

interface Props {
  logsByDate: Map<string, ExerciseLog[]>
  exercises: Exercise[]
}

export function RecentWorkoutsCard({ logsByDate, exercises }: Props) {
  const exerciseMap = new Map(exercises.map((e) => [e.id, e]))
  const recentDates = Array.from(logsByDate.keys()).slice(0, 3)

  if (recentDates.length === 0) {
    return (
      <Card>
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Recent Workouts</p>
        <p className="text-sm text-gray-400">No workouts logged yet. Start your first session!</p>
      </Card>
    )
  }

  return (
    <Card padding={false}>
      <div className="px-4 pt-4 pb-2">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Recent Workouts</p>
      </div>
      <div className="divide-y divide-gray-100">
        {recentDates.map((date) => {
          const logs = logsByDate.get(date)!
          return (
            <Link key={date} to={`/history`} className="block px-4 py-3 hover:bg-gray-50 active:bg-gray-100">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">{formatDisplayDate(date)}</span>
                <span className="text-xs text-gray-400">{logs.length} exercise{logs.length !== 1 ? 's' : ''}</span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {logs
                  .map((l) => exerciseMap.get(l.exerciseId)?.name ?? 'Unknown')
                  .join(' · ')}
              </p>
            </Link>
          )
        })}
      </div>
    </Card>
  )
}
