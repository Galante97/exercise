import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui/PageHeader'
import { TodayProgramCard } from '../components/dashboard/TodayProgramCard'
import { SymptomCheckInWidget } from '../components/dashboard/SymptomCheckInWidget'
import { RecentWorkoutsCard } from '../components/dashboard/RecentWorkoutsCard'
import { ProgressionAlertsCard } from '../components/dashboard/ProgressionAlertsCard'
import { useProgramDays } from '../hooks/useProgramDays'
import { useExercises } from '../hooks/useExercises'
import { useTodaySymptomCheckIn } from '../hooks/useSymptomCheckIns'
import { useAllLogsByDate } from '../hooks/useExerciseLogs'
import { useProgressionStatus } from '../hooks/useProgressionStatus'
import { currentDayOfWeek } from '../lib/dateUtils'

export function DashboardPage() {
  const { data: days = [] } = useProgramDays()
  const { data: exercises = [] } = useExercises()
  const { data: todayCheckIn } = useTodaySymptomCheckIn()
  const { data: logsByDate = new Map() } = useAllLogsByDate()
  const { data: progressionStatus = new Map() } = useProgressionStatus()

  const today = currentDayOfWeek()
  const todayDay = days.find((d) => d.scheduledDays.includes(today as any)) ?? null

  return (
    <div>
      <PageHeader
        title="PT Tracker"
        right={
          <Link to="/settings" className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-gray-600">
            <GearIcon />
          </Link>
        }
      />
      <div className="px-4 space-y-4 pb-4">
        <TodayProgramCard todayDay={todayDay} allDays={days} />
        <SymptomCheckInWidget existing={todayCheckIn} />
        <ProgressionAlertsCard statusMap={progressionStatus} exercises={exercises} />
        <RecentWorkoutsCard logsByDate={logsByDate} exercises={exercises} />
      </div>
    </div>
  )
}

function GearIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
    </svg>
  )
}
