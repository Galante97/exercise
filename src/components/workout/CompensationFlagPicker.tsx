import type { CompensationFlag } from '../../db/schema'
import { COMPENSATION_FLAG_LABELS } from '../../db/schema'

interface Props {
  selected: CompensationFlag[]
  onChange: (flags: CompensationFlag[]) => void
}

const ALL_FLAGS = Object.keys(COMPENSATION_FLAG_LABELS) as CompensationFlag[]

export function CompensationFlagPicker({ selected, onChange }: Props) {
  const toggle = (flag: CompensationFlag) => {
    if (selected.includes(flag)) {
      onChange(selected.filter((f) => f !== flag))
    } else {
      onChange([...selected, flag])
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {ALL_FLAGS.map((flag) => (
        <button
          key={flag}
          type="button"
          onClick={() => toggle(flag)}
          className={['rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
            selected.includes(flag)
              ? 'bg-orange-500 text-white'
              : 'bg-gray-100 text-gray-600'
          ].join(' ')}
        >
          {COMPENSATION_FLAG_LABELS[flag]}
        </button>
      ))}
    </div>
  )
}
