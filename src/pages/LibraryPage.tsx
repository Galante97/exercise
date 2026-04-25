import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Exercise, Category, BodyRegion } from '../db/schema'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { ExerciseCard } from '../components/library/ExerciseCard'
import { ExerciseFilters } from '../components/library/ExerciseFilters'
import { ExerciseDetailSheet } from '../components/library/ExerciseDetailSheet'
import { useExercises } from '../hooks/useExercises'
import { useProgressionStatus } from '../hooks/useProgressionStatus'
import { buildChains } from '../lib/chains'

export function LibraryPage() {
  const { data: exercises = [] } = useExercises()
  const { data: statusMap = new Map() } = useProgressionStatus()

  const [selectedCategories, setSelectedCategories] = useState<Category[]>([])
  const [selectedRegions, setSelectedRegions] = useState<BodyRegion[]>([])
  const [showInactive, setShowInactive] = useState(false)
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null)

  const chainMap = buildChains(exercises)

  const toggleCategory = (c: Category) =>
    setSelectedCategories((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    )

  const toggleRegion = (r: BodyRegion) =>
    setSelectedRegions((prev) =>
      prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]
    )

  // When filters are active, show all matching exercises individually.
  // When no filters, group by chain and show only the chain root card.
  const hasFilters = selectedCategories.length > 0 || selectedRegions.length > 0 || showInactive

  const displayed: Exercise[] = hasFilters
    ? exercises.filter((e) => {
        if (!showInactive && !e.isActive) return false
        if (selectedCategories.length > 0 && !selectedCategories.includes(e.category)) return false
        if (selectedRegions.length > 0 && !selectedRegions.includes(e.bodyRegion)) return false
        return true
      })
    : exercises.filter((e) => !e.previousExerciseId) // chain roots only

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

      <div className="px-4 space-y-3 pb-4">
        {displayed.map((ex) => (
          <ExerciseCard
            key={ex.id}
            exercise={ex}
            progressionStatus={statusMap.get(ex.id)}
            chain={!hasFilters ? chainMap.get(ex.id) : undefined}
            onClick={() => setSelectedExercise(ex)}
            onChainExerciseClick={(chainEx) => setSelectedExercise(chainEx)}
          />
        ))}
        {displayed.length === 0 && (
          <p className="text-center text-sm text-gray-400 py-12">No exercises match your filters.</p>
        )}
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
