import type { Category, BodyRegion } from '../../db/schema'
import { CATEGORY_LABELS, BODY_REGION_LABELS } from '../../db/schema'

interface Props {
  selectedCategories: Category[]
  selectedRegions: BodyRegion[]
  showInactive: boolean
  onToggleCategory: (c: Category) => void
  onToggleRegion: (r: BodyRegion) => void
  onToggleInactive: () => void
}

export function ExerciseFilters({
  selectedCategories,
  selectedRegions,
  showInactive,
  onToggleCategory,
  onToggleRegion,
  onToggleInactive,
}: Props) {
  const categories = Object.keys(CATEGORY_LABELS) as Category[]
  const regions = Object.keys(BODY_REGION_LABELS) as BodyRegion[]

  return (
    <div className="px-4 space-y-3">
      <div>
        <p className="text-xs text-gray-400 mb-1.5">Category</p>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => onToggleCategory(c)}
              className={['rounded-full px-3 py-1 text-xs font-medium transition-colors',
                selectedCategories.includes(c)
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600'
              ].join(' ')}
            >
              {CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs text-gray-400 mb-1.5">Body Region</p>
        <div className="flex flex-wrap gap-2">
          {regions.map((r) => (
            <button
              key={r}
              onClick={() => onToggleRegion(r)}
              className={['rounded-full px-3 py-1 text-xs font-medium transition-colors',
                selectedRegions.includes(r)
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600'
              ].join(' ')}
            >
              {BODY_REGION_LABELS[r]}
            </button>
          ))}
        </div>
      </div>
      <button
        onClick={onToggleInactive}
        className={['rounded-full px-3 py-1 text-xs font-medium transition-colors',
          showInactive ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-600'
        ].join(' ')}
      >
        {showInactive ? 'Showing all' : 'Show inactive'}
      </button>
    </div>
  )
}
