import { useState } from 'react'
import type { ExerciseLog, Exercise } from '../../db/schema'
import { COMPENSATION_FLAG_LABELS } from '../../db/schema'
import { formatDisplayDate } from '../../lib/dateUtils'
import { Card } from '../ui/Card'

interface Props {
  logsByDate: Map<string, ExerciseLog[]>
  exercises: Exercise[]
}

export function LogsByDateList({ logsByDate, exercises }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const exerciseMap = new Map(exercises.map((e) => [e.id, e]))
  const dates = Array.from(logsByDate.keys())

  if (dates.length === 0) {
    return <p className="text-center text-sm text-gray-400 py-12">No logs yet.</p>
  }

  return (
    <div className="space-y-3">
      {dates.map((date) => {
        const logs = logsByDate.get(date)!
        const isOpen = expanded === date
        return (
          <Card key={date} padding={false}>
            <button
              className="w-full flex items-center justify-between px-4 py-3"
              onClick={() => setExpanded(isOpen ? null : date)}
            >
              <div>
                <p className="text-sm font-semibold text-gray-900 text-left">{formatDisplayDate(date)}</p>
                <p className="text-xs text-gray-400 text-left mt-0.5">
                  {logs.map((l) => exerciseMap.get(l.exerciseId)?.name ?? 'Unknown').join(' · ')}
                </p>
              </div>
              <span className="text-gray-400 text-xs ml-4">{isOpen ? '▲' : '▼'}</span>
            </button>
            {isOpen && (
              <div className="border-t border-gray-100 divide-y divide-gray-100">
                {logs.map((log) => {
                  const ex = exerciseMap.get(log.exerciseId)
                  return (
                    <div key={log.id} className="px-4 py-3">
                      <div className="flex items-start justify-between">
                        <p className="text-sm font-semibold text-gray-800">{ex?.name ?? 'Unknown'}</p>
                        <span className={['text-xs font-medium rounded-full px-2 py-0.5',
                          log.completedSuccessfully ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                        ].join(' ')}>
                          {log.completedSuccessfully ? 'Done' : 'Partial'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {log.setsCompleted} sets · {log.repsPerSet.join('/')} reps
                        {log.holdSecondsPerSet && log.holdSecondsPerSet.length > 0 &&
                          ` · ${log.holdSecondsPerSet.join('/')}s hold`}
                        {log.weight && ` · ${log.weight}kg`}
                      </p>
                      {(log.painLevel > 0 || log.sorenessLevel > 0) && (
                        <div className="flex gap-3 mt-1.5">
                          {log.painLevel > 0 && (
                            <span className="text-xs text-red-600">Pain: {log.painLevel}/10</span>
                          )}
                          {log.sorenessLevel > 0 && (
                            <span className="text-xs text-yellow-600">Soreness: {log.sorenessLevel}/10</span>
                          )}
                        </div>
                      )}
                      {log.compensationFlags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {log.compensationFlags.map((f) => (
                            <span key={f} className="text-xs bg-orange-50 text-orange-700 rounded-full px-2 py-0.5">
                              {COMPENSATION_FLAG_LABELS[f]}
                            </span>
                          ))}
                        </div>
                      )}
                      {log.notes && (
                        <p className="text-xs text-gray-500 mt-1.5 italic">"{log.notes}"</p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </Card>
        )
      })}
    </div>
  )
}
