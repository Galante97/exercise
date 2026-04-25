import type { SetDraft } from '../../db/schema'
import { NumberInput } from '../ui/NumberInput'

interface Props {
  index: number
  set: SetDraft
  showHold: boolean
  onChange: (s: SetDraft) => void
}

export function SetRow({ index, set, showHold, onChange }: Props) {
  return (
    <div className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm font-medium text-gray-400 w-8 text-center">S{index + 1}</span>
      {showHold ? (
        <NumberInput
          value={set.holdSeconds}
          onChange={(v) => onChange({ ...set, holdSeconds: v })}
          label="Hold (s)"
          min={1}
          max={300}
        />
      ) : (
        <NumberInput
          value={set.reps}
          onChange={(v) => onChange({ ...set, reps: v })}
          label="Reps"
          min={1}
          max={100}
        />
      )}
      <NumberInput
        value={set.weight}
        onChange={(v) => onChange({ ...set, weight: v === 0 ? null : v })}
        label="Weight"
        min={0}
        max={999}
      />
      <button
        type="button"
        onClick={() => onChange({ ...set, completed: !set.completed })}
        className={['w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-colors flex-shrink-0',
          set.completed
            ? 'bg-green-500 text-white'
            : 'bg-gray-100 text-gray-400'
        ].join(' ')}
      >
        ✓
      </button>
    </div>
  )
}
