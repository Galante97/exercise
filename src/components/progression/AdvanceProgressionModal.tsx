import type { Exercise } from '../../db/schema'
import { Button } from '../ui/Button'

interface Props {
  current: Exercise | null
  next: Exercise | null
  open: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function AdvanceProgressionModal({ current, next, open, onConfirm, onCancel }: Props) {
  if (!open || !current || !next) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center px-4 pb-8" onClick={onCancel}>
      <div className="absolute inset-0 bg-black/40" />
      <div
        className="relative bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold text-gray-900 mb-1">Advance progression?</h3>
        <p className="text-sm text-gray-500 mb-5">This will mark the current exercise inactive and activate the next.</p>

        <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-4 mb-6">
          <div className="text-center flex-1">
            <p className="text-xs text-gray-500 mb-1">Current</p>
            <p className="text-sm font-semibold text-gray-700">{current.name}</p>
          </div>
          <span className="text-gray-400 text-xl">→</span>
          <div className="text-center flex-1">
            <p className="text-xs text-green-600 mb-1">Next</p>
            <p className="text-sm font-bold text-green-700">{next.name}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={onCancel}>Cancel</Button>
          <Button fullWidth onClick={onConfirm}>Confirm</Button>
        </div>
      </div>
    </div>
  )
}
