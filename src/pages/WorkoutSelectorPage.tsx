import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useProgramDays } from '../hooks/useProgramDays'
import { currentDayOfWeek } from '../lib/dateUtils'

export function WorkoutSelectorPage() {
  const { data: days = [] } = useProgramDays()
  const today = currentDayOfWeek()

  return (
    <div>
      <PageHeader title="Start Workout" subtitle="Select a program day" />
      <div className="px-4 space-y-3 pb-4">
        {days.map((day) => {
          const isToday = day.scheduledDays.includes(today as any)
          return (
            <Card key={day.id} className={isToday ? 'border-indigo-200 bg-indigo-50' : ''}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {isToday && (
                      <span className="text-xs font-medium text-indigo-700 bg-indigo-100 rounded-full px-2 py-0.5">
                        Today
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-gray-900">{day.name}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {day.assignedExercises.length} exercises · {day.scheduledDays.join(', ')}
                  </p>
                  {day.notes && <p className="text-xs text-gray-400 mt-1">{day.notes}</p>}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link to={`/workout/${day.id}/edit`}>
                    <button className="text-gray-400 text-xs font-medium px-2 py-1 rounded-lg hover:bg-gray-100">
                      Edit
                    </button>
                  </Link>
                  <Link to={`/workout/${day.id}`}>
                    <Button size="sm" variant={isToday ? 'primary' : 'secondary'}>
                      Start
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          )
        })}

        <Link to="/workout/new">
          <button className="w-full border-2 border-dashed border-gray-200 rounded-xl py-3 text-sm text-gray-500 font-medium hover:border-indigo-300 hover:text-indigo-600 transition-colors">
            + New workout day
          </button>
        </Link>

        <Link to="/workout/adhoc">
          <button className="w-full bg-indigo-50 border border-indigo-200 rounded-xl py-3 text-sm text-indigo-700 font-medium hover:bg-indigo-100 transition-colors">
            ＋ Quick session
          </button>
        </Link>
      </div>
    </div>
  )
}
