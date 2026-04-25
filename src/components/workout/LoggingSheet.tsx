import { useState } from 'react'
import { Drawer } from 'vaul'
import type { Exercise, LogDraft, SetDraft } from '../../db/schema'
import { Slider } from '../ui/Slider'
import { Button } from '../ui/Button'
import { SetRow } from './SetRow'
import { CompensationFlagPicker } from './CompensationFlagPicker'

interface Props {
  exercise: Exercise | null
  open: boolean
  onClose: () => void
  onSave: (draft: LogDraft) => void
}

function buildDefaultDraft(exercise: Exercise): LogDraft {
  const sets: SetDraft[] = Array.from({ length: exercise.defaultSets }, () => ({
    reps: exercise.defaultRepMax,
    holdSeconds: exercise.defaultHoldSeconds ?? null,
    weight: null,
    bandLevel: null,
    completed: false,
  }))
  return {
    exerciseId: exercise.id,
    sets,
    painLevel: 0,
    sorenessLevel: 0,
    compensationFlags: [],
    notes: '',
    completedSuccessfully: false,
  }
}

export function LoggingSheet({ exercise, open, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<LogDraft | null>(null)
  const [showCompensation, setShowCompensation] = useState(false)
  const [showNotes, setShowNotes] = useState(false)

  const activeDraft = draft ?? (exercise ? buildDefaultDraft(exercise) : null)
  const isHold = !!exercise?.defaultHoldSeconds

  const handleOpen = () => {
    if (exercise) setDraft(buildDefaultDraft(exercise))
    setShowCompensation(false)
    setShowNotes(false)
  }

  const quickComplete = () => {
    if (!exercise || !activeDraft) return
    setDraft({
      ...activeDraft,
      sets: activeDraft.sets.map((s) => ({ ...s, completed: true })),
      completedSuccessfully: true,
    })
  }

  const updateSet = (i: number, s: SetDraft) => {
    if (!activeDraft) return
    const sets = [...activeDraft.sets]
    sets[i] = s
    const allDone = sets.every((s) => s.completed)
    setDraft({ ...activeDraft, sets, completedSuccessfully: allDone })
  }

  const addSet = () => {
    if (!activeDraft || !exercise) return
    const last = activeDraft.sets[activeDraft.sets.length - 1]
    setDraft({ ...activeDraft, sets: [...activeDraft.sets, { ...last, completed: false }] })
  }

  const removeSet = () => {
    if (!activeDraft || activeDraft.sets.length <= 1) return
    setDraft({ ...activeDraft, sets: activeDraft.sets.slice(0, -1) })
  }

  const handleSave = () => {
    if (!activeDraft) return
    onSave(activeDraft)
    setDraft(null)
    onClose()
  }

  if (!exercise) return null

  const rxLabel = isHold
    ? `${exercise.defaultSets}×${exercise.defaultHoldSeconds}s`
    : `${exercise.defaultSets}×${exercise.defaultRepMax} reps`

  return (
    <Drawer.Root open={open} onOpenChange={(o) => { if (!o) onClose() }} onAnimationEnd={(o) => { if (o) handleOpen() }}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl max-h-[92dvh] flex flex-col max-w-lg mx-auto">
          <div className="flex-shrink-0 w-10 h-1.5 bg-gray-300 rounded-full mx-auto mt-3 mb-1" />

          {/* Header */}
          <div className="flex-shrink-0 px-4 py-3 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">{exercise.name}</h3>
              <div className="flex items-center gap-2">
                {exercise.videoUrl && (
                  <button
                    onClick={() => window.open(exercise.videoUrl, '_blank')}
                    className="text-xs text-indigo-600 font-medium px-2 py-1 bg-indigo-50 rounded-lg"
                  >
                    ▶ Watch demo
                  </button>
                )}
                <button onClick={onClose} className="text-gray-400 p-1">✕</button>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">Default: {rxLabel}</p>
          </div>

          {/* Quick complete */}
          <div className="flex-shrink-0 px-4 py-3 border-b border-gray-100">
            <Button
              variant={activeDraft?.completedSuccessfully ? 'primary' : 'secondary'}
              fullWidth
              onClick={quickComplete}
            >
              {activeDraft?.completedSuccessfully ? '✓ Completed as Rx\'d' : `Quick complete — ${rxLabel}`}
            </Button>
          </div>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
            {/* Sets */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-gray-700">Sets</p>
                <div className="flex gap-2">
                  <button type="button" onClick={removeSet} className="text-xs text-gray-500 px-2 py-1 bg-gray-100 rounded">−</button>
                  <button type="button" onClick={addSet} className="text-xs text-gray-500 px-2 py-1 bg-gray-100 rounded">+</button>
                </div>
              </div>
              {activeDraft?.sets.map((s, i) => (
                <SetRow
                  key={i}
                  index={i}
                  set={s}
                  showHold={isHold}
                  onChange={(ns) => updateSet(i, ns)}
                />
              ))}
            </div>

            {/* Pain & Soreness — always visible */}
            <div className="space-y-3 py-3 border-t border-gray-100">
              <Slider
                label="Pain"
                value={activeDraft?.painLevel ?? 0}
                onChange={(v) => activeDraft && setDraft({ ...activeDraft, painLevel: v })}
                colorScale
              />
              <Slider
                label="Soreness"
                value={activeDraft?.sorenessLevel ?? 0}
                onChange={(v) => activeDraft && setDraft({ ...activeDraft, sorenessLevel: v })}
                colorScale
              />
            </div>

            {/* Compensation flags */}
            <div className="border-t border-gray-100 pt-3">
              <button
                type="button"
                onClick={() => setShowCompensation((v) => !v)}
                className="flex items-center justify-between w-full text-sm font-medium text-gray-700 mb-2"
              >
                <span>Compensation patterns</span>
                <span className="text-gray-400 text-xs">
                  {activeDraft?.compensationFlags.length ? `${activeDraft.compensationFlags.length} selected` : showCompensation ? '▲' : '▼'}
                </span>
              </button>
              {(showCompensation || (activeDraft?.compensationFlags.length ?? 0) > 0) && (
                <CompensationFlagPicker
                  selected={activeDraft?.compensationFlags ?? []}
                  onChange={(flags) => activeDraft && setDraft({ ...activeDraft, compensationFlags: flags })}
                />
              )}
            </div>

            {/* Notes */}
            <div className="border-t border-gray-100 pt-3">
              <button
                type="button"
                onClick={() => setShowNotes((v) => !v)}
                className="flex items-center justify-between w-full text-sm font-medium text-gray-700 mb-2"
              >
                <span>Notes</span>
                <span className="text-gray-400 text-xs">{showNotes ? '▲' : '▼'}</span>
              </button>
              {showNotes && (
                <textarea
                  value={activeDraft?.notes ?? ''}
                  onChange={(e) => activeDraft && setDraft({ ...activeDraft, notes: e.target.value })}
                  placeholder="How did it feel? Anything to remember?"
                  rows={3}
                  className="w-full text-sm border border-gray-200 rounded-lg p-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              )}
            </div>
          </div>

          {/* Save */}
          <div className="flex-shrink-0 px-4 py-3 border-t border-gray-100 pb-safe">
            <Button onClick={handleSave} fullWidth size="lg">
              Save Log
            </Button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
