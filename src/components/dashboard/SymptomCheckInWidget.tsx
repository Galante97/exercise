import { useState } from 'react'
import type { SymptomCheckIn } from '../../db/schema'
import { Card } from '../ui/Card'
import { Slider } from '../ui/Slider'
import { Button } from '../ui/Button'
import { todayISO } from '../../lib/dateUtils'
import { useSaveSymptomCheckIn } from '../../hooks/useSymptomCheckIns'

interface Props {
  existing: SymptomCheckIn | undefined
}

function emptyCheckIn(): SymptomCheckIn {
  return {
    id: crypto.randomUUID(),
    date: todayISO(),
    backPain: 0,
    shoulderPain: 0,
    neckTrapTension: 0,
    sittingTolerance: 5,
    generalNotes: '',
  }
}

export function SymptomCheckInWidget({ existing }: Props) {
  const [editing, setEditing] = useState(!existing)
  const [form, setForm] = useState<SymptomCheckIn>(existing ?? emptyCheckIn())
  const save = useSaveSymptomCheckIn()

  const handleSave = async () => {
    await save.mutateAsync(form)
    setEditing(false)
  }

  if (!editing && existing) {
    return (
      <Card>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Today's Check-in</p>
          <button onClick={() => setEditing(true)} className="text-xs text-indigo-600 font-medium">
            Edit
          </button>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          <SymptomPill label="Back" value={existing.backPain} />
          <SymptomPill label="Shoulder" value={existing.shoulderPain} />
          <SymptomPill label="Neck/Trap" value={existing.neckTrapTension} />
          <SymptomPill label="Sitting" value={existing.sittingTolerance} inverted />
        </div>
        {existing.generalNotes && (
          <p className="text-sm text-gray-500 mt-3 italic">"{existing.generalNotes}"</p>
        )}
      </Card>
    )
  }

  return (
    <Card>
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-4">Daily Check-in</p>
      <div className="space-y-4">
        <Slider
          label="Back pain"
          value={form.backPain}
          onChange={(v) => setForm((f) => ({ ...f, backPain: v }))}
          colorScale
        />
        <Slider
          label="Shoulder pain"
          value={form.shoulderPain}
          onChange={(v) => setForm((f) => ({ ...f, shoulderPain: v }))}
          colorScale
        />
        <Slider
          label="Neck / trap tension"
          value={form.neckTrapTension}
          onChange={(v) => setForm((f) => ({ ...f, neckTrapTension: v }))}
          colorScale
        />
        <Slider
          label="Sitting tolerance"
          value={form.sittingTolerance}
          onChange={(v) => setForm((f) => ({ ...f, sittingTolerance: v }))}
        />
        <textarea
          value={form.generalNotes}
          onChange={(e) => setForm((f) => ({ ...f, generalNotes: e.target.value }))}
          placeholder="Any notes for today..."
          rows={2}
          className="w-full text-sm border border-gray-200 rounded-lg p-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <div className="flex gap-2">
          <Button onClick={handleSave} fullWidth disabled={save.isPending}>
            {save.isPending ? 'Saving…' : 'Save Check-in'}
          </Button>
          {existing && (
            <Button variant="ghost" onClick={() => { setForm(existing); setEditing(false) }}>
              Cancel
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}

function SymptomPill({ label, value, inverted = false }: { label: string; value: number; inverted?: boolean }) {
  const isGood = inverted ? value >= 6 : value === 0
  const isMid = inverted ? value >= 4 : value <= 3
  const color = isGood ? 'text-green-600' : isMid ? 'text-yellow-600' : 'text-red-600'
  const bg = isGood ? 'bg-green-50' : isMid ? 'bg-yellow-50' : 'bg-red-50'
  return (
    <div className={['rounded-lg px-3 py-2', bg].join(' ')}>
      <p className="text-xs text-gray-500">{label}</p>
      <p className={['text-sm font-semibold', color].join(' ')}>
        {inverted ? `${value}/10` : value === 0 ? 'None' : `${value}/10`}
      </p>
    </div>
  )
}
