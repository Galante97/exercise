interface NumberInputProps {
  value: number | null
  onChange: (val: number) => void
  min?: number
  max?: number
  placeholder?: string
  label?: string
}

export function NumberInput({ value, onChange, min = 0, max = 999, placeholder = '—', label }: NumberInputProps) {
  const decrement = () => onChange(Math.max(min, (value ?? 0) - 1))
  const increment = () => onChange(Math.min(max, (value ?? 0) + 1))

  return (
    <div className="flex flex-col items-center gap-1">
      {label && <span className="text-xs text-gray-500">{label}</span>}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={decrement}
          className="w-8 h-8 rounded-lg bg-gray-100 text-gray-700 text-lg font-medium flex items-center justify-center active:bg-gray-200"
        >
          −
        </button>
        <input
          type="number"
          value={value ?? ''}
          onChange={(e) => {
            const n = parseInt(e.target.value)
            if (!isNaN(n)) onChange(Math.min(max, Math.max(min, n)))
          }}
          placeholder={placeholder}
          className="w-12 text-center text-sm font-semibold border border-gray-200 rounded-lg py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button
          type="button"
          onClick={increment}
          className="w-8 h-8 rounded-lg bg-gray-100 text-gray-700 text-lg font-medium flex items-center justify-center active:bg-gray-200"
        >
          +
        </button>
      </div>
    </div>
  )
}
