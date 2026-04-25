import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { BodyRegion } from '../db/schema'
import { BODY_REGION_LABELS } from '../db/schema'
import { PageHeader } from '../components/ui/PageHeader'
import { Badge } from '../components/ui/Badge'
import { useExercises } from '../hooks/useExercises'

const REGION_ORDER: BodyRegion[] = ['core', 'back', 'hips', 'shoulder', 'neck', 'feet_ankles']

export function AdHocSessionPage() {
  const navigate = useNavigate()
  const { data: exercises = [] } = useExercises()
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const toggle = (id: string) =>
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])

  const grouped = REGION_ORDER.reduce<{ region: BodyRegion; items: typeof exercises }[]>((acc, region) => {
    const items = exercises
      .filter((e) => e.bodyRegion === region)
      .sort((a, b) => a.name.localeCompare(b.name))
    if (items.length > 0) acc.push({ region, items })
    return acc
  }, [])

  const handleStart = () => {
    if (selectedIds.length === 0) return
    navigate('/workout/session', { state: { exerciseIds: selectedIds } })
  }

  return (
    <div className="pb-28">
      <PageHeader
        title="Quick Session"
        subtitle="Pick exercises to log today"
      />

      <div className="px-4 space-y-5">
        {grouped.map(({ region, items }) => (
          <div key={region}>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
              {BODY_REGION_LABELS[region]}
            </p>
            <div className="space-y-1.5">
              {items.map((ex) => {
                const selected = selectedIds.includes(ex.id)
                return (
                  <button
                    key={ex.id}
                    onClick={() => toggle(ex.id)}
                    className={[
                      'w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-colors',
                      selected
                        ? 'bg-indigo-50 border-indigo-300'
                        : 'bg-white border-gray-200',
                    ].join(' ')}
                  >
                    <span className={[
                      'w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center',
                      selected ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300',
                    ].join(' ')}>
                      {selected && (
                        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="text-sm font-medium text-gray-900">{ex.name}</span>
                      <span className="text-xs text-gray-400 ml-2">
                        {ex.defaultSets}×{ex.defaultRepMin}–{ex.defaultRepMax}
                      </span>
                    </span>
                    <Badge
                      label={ex.isActive ? 'Active' : 'Inactive'}
                      color={ex.isActive ? 'green' : 'gray'}
                    />
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Sticky bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white border-t border-gray-100 px-4 py-3 pb-safe">
        <button
          onClick={handleStart}
          disabled={selectedIds.length === 0}
          className="w-full bg-indigo-600 text-white font-semibold rounded-xl py-3 text-sm disabled:opacity-40 active:bg-indigo-700 transition-colors"
        >
          {selectedIds.length === 0
            ? 'Select exercises to start'
            : `Start session · ${selectedIds.length} exercise${selectedIds.length === 1 ? '' : 's'}`}
        </button>
      </div>
    </div>
  )
}
