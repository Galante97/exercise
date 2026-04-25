interface SliderProps {
  label: string
  value: number
  onChange: (val: number) => void
  max?: number
  colorScale?: boolean
}

export function Slider({ label, value, onChange, max = 10, colorScale = false }: SliderProps) {
  const getColor = () => {
    if (!colorScale) return 'accent-indigo-600'
    if (value === 0) return 'accent-gray-400'
    if (value <= 3) return 'accent-green-500'
    if (value <= 6) return 'accent-yellow-500'
    return 'accent-red-500'
  }

  const getLabelColor = () => {
    if (!colorScale || value === 0) return 'text-gray-500'
    if (value <= 3) return 'text-green-600'
    if (value <= 6) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className={['text-sm font-bold tabular-nums', getLabelColor()].join(' ')}>
          {value === 0 ? 'None' : `${value}/10`}
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={['w-full h-2 rounded-lg appearance-none bg-gray-200 cursor-pointer', getColor()].join(' ')}
      />
    </div>
  )
}
