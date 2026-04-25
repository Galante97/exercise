import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Drawer } from 'vaul'
import type { DayOfWeek, BodyRegion } from '../db/schema'
import { BODY_REGION_LABELS } from '../db/schema'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { useExercises } from '../hooks/useExercises'
import { useProgramDay, useSaveProgramDay, useDeleteProgramDay } from '../hooks/useProgramDays'

const DAYS: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu',
  friday: 'Fri', saturday: 'Sat', sunday: 'Sun',
}
const REGION_ORDER: BodyRegion[] = ['core', 'back', 'hips', 'shoulder', 'neck', 'feet_ankles']

const inputClass = 'w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400'

export function ProgramDayFormPage() {
  const { dayId } = useParams<{ dayId: string }>()
  const navigate = useNavigate()
  const isEdit = !!dayId

  const { data: existing } = useProgramDay(dayId)
  const { data: allExercises = [] } = useExercises()
  const save = useSaveProgramDay()
  const deleteDay = useDeleteProgramDay()

  const [name, setName] = useState('')
  const [notes, setNotes] = useState('')
  const [scheduledDays, setScheduledDays] = useState<DayOfWeek[]>([])
  const [exerciseIds, setExerciseIds] = useState<string[]>([])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [id] = useState(() => crypto.randomUUID())

  useEffect(() => {
    if (existing) {
      setName(existing.name)
      setNotes(existing.notes)
      setScheduledDays(existing.scheduledDays)
      setExerciseIds(existing.assignedExercises)
    }
  }, [existing])

  const toggleDay = (d: DayOfWeek) =>
    setScheduledDays((prev) => prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d])

  const removeExercise = (exId: string) =>
    setExerciseIds((prev) => prev.filter((x) => x !== exId))

  const moveUp = (i: number) => {
    if (i === 0) return
    setExerciseIds((prev) => {
      const next = [...prev]
      ;[next[i - 1], next[i]] = [next[i], next[i - 1]]
      return next
    })
  }

  const moveDown = (i: number) => {
    setExerciseIds((prev) => {
      if (i === prev.length - 1) return prev
      const next = [...prev]
      ;[next[i], next[i + 1]] = [next[i + 1], next[i]]
      return next
    })
  }

  const addExercise = (exId: string) => {
    if (!exerciseIds.includes(exId)) setExerciseIds((prev) => [...prev, exId])
  }

  const handleSave = async () => {
    if (!name.trim()) return
    await save.mutateAsync({
      id: isEdit ? dayId! : id,
      name: name.trim(),
      notes: notes.trim(),
      scheduledDays,
      assignedExercises: exerciseIds,
    })
    navigate('/workout')
  }

  const handleDelete = async () => {
    if (!dayId) return
    await deleteDay.mutateAsync(dayId)
    navigate('/workout')
  }

  const exerciseMap = new Map(allExercises.map((e) => [e.id, e]))

  const grouped = REGION_ORDER.reduce<{ region: BodyRegion; items: typeof allExercises }[]>((acc, region) => {
    const items = allExercises
      .filter((e) => e.bodyRegion === region)
      .sort((a, b) => a.name.localeCompare(b.name))
    if (items.length > 0) acc.push({ region, items })
    return acc
  }, [])

  return (
    <div>
      <PageHeader title={isEdit ? 'Edit Workout Day' : 'New Workout Day'} />

      <div className="px-4 space-y-5 pb-8">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            placeholder="e.g. Day A — Lower Body"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className={inputClass}
            placeholder="What's the focus of this day?"
          />
        </div>

        {/* Scheduled days */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Scheduled days</label>
          <div className="flex gap-1.5 flex-wrap">
            {DAYS.map((d) => (
              <button
                key={d}
                onClick={() => toggleDay(d)}
                className={[
                  'px-3 py-1.5 rounded-full text-xs font-medium border transition-colors',
                  scheduledDays.includes(d)
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-gray-600 border-gray-200',
                ].join(' ')}
              >
                {DAY_LABELS[d]}
              </button>
            ))}
          </div>
        </div>

        {/* Exercise list */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">
              Exercises ({exerciseIds.length})
            </label>
            <button
              onClick={() => setPickerOpen(true)}
              className="text-xs text-indigo-600 font-medium px-2 py-1 bg-indigo-50 rounded-lg"
            >
              + Add exercises
            </button>
          </div>

          {exerciseIds.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-6 border border-dashed border-gray-200 rounded-xl">
              No exercises yet — tap + Add exercises
            </p>
          )}

          <div className="space-y-2">
            {exerciseIds.map((exId, i) => {
              const ex = exerciseMap.get(exId)
              if (!ex) return null
              return (
                <div key={exId} className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2.5">
                  <div className="flex flex-col gap-0.5 flex-shrink-0">
                    <button
                      onClick={() => moveUp(i)}
                      disabled={i === 0}
                      className="text-gray-300 disabled:opacity-20 leading-none px-0.5"
                      aria-label="Move up"
                    >
                      ▲
                    </button>
                    <button
                      onClick={() => moveDown(i)}
                      disabled={i === exerciseIds.length - 1}
                      className="text-gray-300 disabled:opacity-20 leading-none px-0.5"
                      aria-label="Move down"
                    >
                      ▼
                    </button>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{ex.name}</p>
                    <p className="text-xs text-gray-400">{BODY_REGION_LABELS[ex.bodyRegion]}</p>
                  </div>
                  <button
                    onClick={() => removeExercise(exId)}
                    className="text-gray-300 hover:text-red-400 transition-colors text-lg leading-none flex-shrink-0"
                    aria-label="Remove exercise"
                  >
                    ✕
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Button type="button" variant="secondary" fullWidth onClick={() => navigate('/workout')}>
            Cancel
          </Button>
          <Button fullWidth onClick={handleSave} disabled={!name.trim() || save.isPending}>
            {save.isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>

        {isEdit && !confirmDelete && (
          <button
            onClick={() => setConfirmDelete(true)}
            className="w-full text-sm text-red-500 font-medium py-2"
          >
            Delete this workout day
          </button>
        )}

        {confirmDelete && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
            <p className="text-sm text-red-700 font-medium">Delete "{name}"? This cannot be undone.</p>
            <div className="flex gap-2">
              <Button variant="secondary" fullWidth onClick={() => setConfirmDelete(false)}>
                Cancel
              </Button>
              <button
                onClick={handleDelete}
                disabled={deleteDay.isPending}
                className="flex-1 bg-red-600 text-white text-sm font-semibold rounded-lg py-2.5 disabled:opacity-40"
              >
                {deleteDay.isPending ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Exercise picker sheet */}
      <Drawer.Root open={pickerOpen} onOpenChange={(o) => !o && setPickerOpen(false)}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-black/40 z-50" />
          <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl max-h-[85dvh] flex flex-col max-w-lg mx-auto">
            <div className="flex-shrink-0 w-10 h-1.5 bg-gray-300 rounded-full mx-auto mt-3 mb-2" />
            <div className="flex-shrink-0 flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900">Add Exercises</h3>
              <button onClick={() => setPickerOpen(false)} className="text-gray-400 p-1 text-lg leading-none">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-5">
              {grouped.map(({ region, items }) => (
                <div key={region}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
                    {BODY_REGION_LABELS[region]}
                  </p>
                  <div className="space-y-1.5">
                    {items.map((ex) => {
                      const already = exerciseIds.includes(ex.id)
                      return (
                        <button
                          key={ex.id}
                          onClick={() => { if (!already) addExercise(ex.id) }}
                          disabled={already}
                          className={[
                            'w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-colors',
                            already
                              ? 'bg-gray-50 border-gray-100 opacity-50 cursor-default'
                              : 'bg-white border-gray-200 active:bg-indigo-50',
                          ].join(' ')}
                        >
                          <span className={[
                            'w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center',
                            already ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300',
                          ].join(' ')}>
                            {already && (
                              <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                                <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">{ex.name}</p>
                            <p className="text-xs text-gray-400">
                              {ex.defaultSets}×{ex.defaultRepMin}–{ex.defaultRepMax}
                            </p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex-shrink-0 px-4 py-3 border-t border-gray-100 pb-safe">
              <Button fullWidth onClick={() => setPickerOpen(false)}>
                Done ({exerciseIds.length} selected)
              </Button>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  )
}
