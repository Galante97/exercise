import { Link } from 'react-router-dom'
import type { ProgramDay } from '../../db/schema'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'

interface Props {
  todayDay: ProgramDay | null
  allDays: ProgramDay[]
}

export function TodayProgramCard({ todayDay, allDays }: Props) {
  return (
    <Card>
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Today's Workout</p>
          {todayDay ? (
            <h2 className="text-base font-semibold text-gray-900 mt-0.5">{todayDay.name}</h2>
          ) : (
            <h2 className="text-base font-semibold text-gray-400 mt-0.5">No day scheduled today</h2>
          )}
        </div>
        {todayDay && (
          <span className="text-xs text-gray-500 bg-gray-100 rounded-full px-2 py-1 mt-0.5">
            {todayDay.assignedExercises.length} exercises
          </span>
        )}
      </div>

      {todayDay ? (
        <Link to={`/workout/${todayDay.id}`}>
          <Button fullWidth size="lg">
            Start Workout
          </Button>
        </Link>
      ) : (
        <div className="space-y-2">
          <p className="text-sm text-gray-500">Pick a day to start:</p>
          <div className="flex flex-col gap-2">
            {allDays.map((day) => (
              <Link key={day.id} to={`/workout/${day.id}`}>
                <Button variant="secondary" fullWidth size="sm">
                  {day.name}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}
