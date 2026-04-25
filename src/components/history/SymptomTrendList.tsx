import type { SymptomCheckIn } from '../../db/schema'
import { Card } from '../ui/Card'
import { formatDisplayDate } from '../../lib/dateUtils'

interface Props {
  checkIns: SymptomCheckIn[]
}

export function SymptomTrendList({ checkIns }: Props) {
  if (checkIns.length === 0) {
    return <p className="text-center text-sm text-gray-400 py-12">No check-ins yet.</p>
  }

  return (
    <div className="space-y-3">
      {checkIns.map((ci) => (
        <Card key={ci.id}>
          <p className="text-xs font-medium text-gray-500 mb-3">{formatDisplayDate(ci.date)}</p>
          <div className="grid grid-cols-2 gap-2">
            <Metric label="Back pain" value={ci.backPain} inverted={false} />
            <Metric label="Shoulder pain" value={ci.shoulderPain} inverted={false} />
            <Metric label="Neck/Trap" value={ci.neckTrapTension} inverted={false} />
            <Metric label="Sitting tolerance" value={ci.sittingTolerance} inverted={true} />
          </div>
          {ci.generalNotes && (
            <p className="text-xs text-gray-500 mt-3 italic">"{ci.generalNotes}"</p>
          )}
        </Card>
      ))}
    </div>
  )
}

function Metric({ label, value, inverted }: { label: string; value: number; inverted: boolean }) {
  const isGood = inverted ? value >= 7 : value === 0
  const isMid = inverted ? value >= 4 : value <= 4
  const color = isGood ? 'text-green-600' : isMid ? 'text-yellow-600' : 'text-red-600'
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className={['text-sm font-semibold', color].join(' ')}>
        {value === 0 && !inverted ? 'None' : `${value}/10`}
      </p>
    </div>
  )
}
