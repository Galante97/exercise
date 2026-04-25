import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Exercise, Category, BodyRegion } from '../db/schema'
import { BODY_REGION_LABELS } from '../db/schema'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { ExerciseCard } from '../components/library/ExerciseCard'
import { ExerciseFilters } from '../components/library/ExerciseFilters'
import { ExerciseDetailSheet } from '../components/library/ExerciseDetailSheet'
import { useExercises } from '../hooks/useExercises'
import { useProgressionStatus } from '../hooks/useProgressionStatus'

const REGION_ORDER: BodyRegion[] = ['core', 'back', 'hips', 'shoulder', 'neck', 'feet_ankles']

export function LibraryPage() {
  const { data: exercises = [] } = useExercises()
  const { data: statusMap = new Map() } = useProgressionStatus()

  const [selectedCategories, setSelectedCategories] = useState<Category[]>([])
  const [selectedRegions, setSelectedRegions] = useState<BodyRegion[]>([])
  const [showInactive, setShowInactive] = useState(false)
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null)

  const toggleCategory = (c: Category) =>
    setSelectedCategories((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    )

  const toggleRegion = (r: BodyRegion) =>
    setSelectedRegions((prev) =>
      prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]
    )

  const displayed: Exercise[] = exercises
    .filter((e) => {
      if (!showInactive && !e.isActive) return false
      if (selectedCategories.length > 0 && !selectedCategories.includes(e.category)) return false
      if (selectedRegions.length > 0 && !selectedRegions.includes(e.bodyRegion)) return false
      return true
    })
    .sort((a, b) => {
      const ri = REGION_ORDER.indexOf(a.bodyRegion) - REGION_ORDER.indexOf(b.bodyRegion)
      return ri !== 0 ? ri : a.name.localeCompare(b.name)
    })

  // Group by body region for section headers
  const grouped = REGION_ORDER.reduce<{ region: BodyRegion; items: Exercise[] }[]>((acc, region) => {
    const items = displayed.filter((e) => e.bodyRegion === region)
    if (items.length > 0) acc.push({ region, items })
    return acc
  }, [])

  return (
    <div>
      <PageHeader
        title="Exercise Library"
        subtitle={`${exercises.filter((e) => e.isActive).length} active · ${exercises.length} total`}
        right={
          <Link to="/library/new">
            <Button size="sm">+ Add</Button>
          </Link>
        }
      />

      <div className="mb-4">
        <ExerciseFilters
          selectedCategories={selectedCategories}
          selectedRegions={selectedRegions}
          showInactive={showInactive}
          onToggleCategory={toggleCategory}
          onToggleRegion={toggleRegion}
          onToggleInactive={() => setShowInactive((v) => !v)}
        />
      </div>

      <div className="px-4 pb-4 space-y-6">
        {grouped.length === 0 && (
          <p className="text-center text-sm text-gray-400 py-12">No exercises match your filters.</p>
        )}
        {grouped.map(({ region, items }) => (
          <div key={region}>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
              {BODY_REGION_LABELS[region]}
            </p>
            <div className="space-y-3">
              {items.map((ex) => (
                <ExerciseCard
                  key={ex.id}
                  exercise={ex}
                  progressionStatus={statusMap.get(ex.id)}
                  onClick={() => setSelectedExercise(ex)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <ExerciseDetailSheet
        exercise={selectedExercise}
        allExercises={exercises}
        progressionStatus={selectedExercise ? statusMap.get(selectedExercise.id) : undefined}
        open={!!selectedExercise}
        onClose={() => setSelectedExercise(null)}
      />
    </div>
  )
}
