import { useState } from 'react'
import { PageHeader } from '../components/ui/PageHeader'
import { LogsByDateList } from '../components/history/LogsByDateList'
import { SymptomTrendList } from '../components/history/SymptomTrendList'
import { useAllLogsByDate } from '../hooks/useExerciseLogs'
import { useExercises } from '../hooks/useExercises'
import { useSymptomCheckIns } from '../hooks/useSymptomCheckIns'

export function HistoryPage() {
  const [tab, setTab] = useState<'logs' | 'symptoms'>('logs')
  const { data: logsByDate = new Map() } = useAllLogsByDate()
  const { data: exercises = [] } = useExercises()
  const { data: checkIns = [] } = useSymptomCheckIns()

  return (
    <div>
      <PageHeader title="History" />
      <div className="flex gap-1 mx-4 mb-4 bg-gray-100 rounded-xl p-1">
        <TabButton active={tab === 'logs'} onClick={() => setTab('logs')}>Workout Logs</TabButton>
        <TabButton active={tab === 'symptoms'} onClick={() => setTab('symptoms')}>Symptoms</TabButton>
      </div>
      <div className="px-4 pb-4">
        {tab === 'logs' ? (
          <LogsByDateList logsByDate={logsByDate} exercises={exercises} />
        ) : (
          <SymptomTrendList checkIns={checkIns} />
        )}
      </div>
    </div>
  )
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={['flex-1 py-2 rounded-lg text-sm font-medium transition-colors',
        active ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
      ].join(' ')}
    >
      {children}
    </button>
  )
}
