import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import type { Exercise, Category, BodyRegion, ResistanceType } from '../db/schema'
import { CATEGORY_LABELS, BODY_REGION_LABELS } from '../db/schema'
import { useExercise, useSaveExercise, useExercises } from '../hooks/useExercises'
import { useProgressionRules } from '../hooks/useProgressionRules'
import { Button } from '../components/ui/Button'
import { PageHeader } from '../components/ui/PageHeader'

type FormValues = Omit<Exercise, 'cues' | 'warnings'> & {
  cuesText: string
  warningsText: string
}

function defaultValues(id: string): FormValues {
  return {
    id,
    name: '',
    category: 'activation',
    bodyRegion: 'hips',
    difficultyLevel: 2,
    description: '',
    cuesText: '',
    warningsText: '',
    notes: '',
    defaultSets: 3,
    defaultRepMin: 8,
    defaultRepMax: 12,
    defaultResistanceType: 'bodyweight',
    progressionRuleId: undefined,
    previousExerciseId: undefined,
    nextExerciseId: undefined,
    isActive: true,
  }
}

export function ExerciseFormPage() {
  const { exerciseId } = useParams<{ exerciseId: string }>()
  const navigate = useNavigate()
  const isEdit = !!exerciseId

  const { data: existing } = useExercise(exerciseId)
  const { data: allExercises = [] } = useExercises()
  const { data: rules = [] } = useProgressionRules()
  const saveExercise = useSaveExercise()

  const { register, handleSubmit, reset, control } = useForm<FormValues>({
    defaultValues: defaultValues(crypto.randomUUID()),
  })

  useEffect(() => {
    if (existing) {
      reset({
        ...existing,
        cuesText: existing.cues.join('\n'),
        warningsText: existing.warnings.join('\n'),
      })
    }
  }, [existing, reset])

  const onSubmit = async (data: FormValues) => {
    const exercise: Exercise = {
      ...data,
      cues: data.cuesText.split('\n').map((s) => s.trim()).filter(Boolean),
      warnings: data.warningsText.split('\n').map((s) => s.trim()).filter(Boolean),
    }
    await saveExercise.mutateAsync(exercise)
    navigate('/library')
  }

  return (
    <div>
      <PageHeader title={isEdit ? 'Edit Exercise' : 'New Exercise'} />
      <form onSubmit={handleSubmit(onSubmit)} className="px-4 space-y-4 pb-8">
        <Field label="Name">
          <input {...register('name', { required: true })} className={inputClass} placeholder="Exercise name" />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Category">
            <select {...register('category')} className={inputClass}>
              {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
              ))}
            </select>
          </Field>
          <Field label="Body Region">
            <select {...register('bodyRegion')} className={inputClass}>
              {(Object.keys(BODY_REGION_LABELS) as BodyRegion[]).map((r) => (
                <option key={r} value={r}>{BODY_REGION_LABELS[r]}</option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Description">
          <textarea {...register('description')} rows={2} className={inputClass} placeholder="Brief description" />
        </Field>

        <Field label="Cues (one per line)">
          <textarea {...register('cuesText')} rows={4} className={inputClass} placeholder="Drive through heels&#10;Squeeze glutes at top" />
        </Field>

        <Field label="Warnings (one per line)">
          <textarea {...register('warningsText')} rows={2} className={inputClass} placeholder="Stop if low back takes over" />
        </Field>

        <div className="grid grid-cols-3 gap-3">
          <Field label="Sets">
            <input type="number" {...register('defaultSets', { valueAsNumber: true })} className={inputClass} />
          </Field>
          <Field label="Rep Min">
            <input type="number" {...register('defaultRepMin', { valueAsNumber: true })} className={inputClass} />
          </Field>
          <Field label="Rep Max">
            <input type="number" {...register('defaultRepMax', { valueAsNumber: true })} className={inputClass} />
          </Field>
        </div>

        <Field label="Hold seconds (optional)">
          <input type="number" {...register('defaultHoldSeconds', { valueAsNumber: true })} className={inputClass} placeholder="—" />
        </Field>

        <Field label="Resistance type">
          <select {...register('defaultResistanceType')} className={inputClass}>
            <option value="">—</option>
            {(['bodyweight','dumbbell','kettlebell','cable','machine','band','barbell'] as ResistanceType[]).map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </Field>

        <Field label="Progression rule">
          <select {...register('progressionRuleId')} className={inputClass}>
            <option value="">None</option>
            {rules.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Previous exercise">
            <select {...register('previousExerciseId')} className={inputClass}>
              <option value="">None</option>
              {allExercises.filter((e) => e.id !== exerciseId).map((e) => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Next exercise">
            <select {...register('nextExerciseId')} className={inputClass}>
              <option value="">None</option>
              {allExercises.filter((e) => e.id !== exerciseId).map((e) => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Difficulty (1–5)">
          <input type="number" min={1} max={5} {...register('difficultyLevel', { valueAsNumber: true })} className={inputClass} />
        </Field>

        <Field label="Demo video URL (optional)">
          <input {...register('videoUrl')} className={inputClass} placeholder="https://www.youtube.com/watch?v=..." />
        </Field>

        <Field label="Notes">
          <textarea {...register('notes')} rows={2} className={inputClass} placeholder="Personal notes..." />
        </Field>

        <Controller
          name="isActive"
          control={control}
          render={({ field }) => (
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={field.value}
                onChange={field.onChange}
                className="w-5 h-5 rounded"
              />
              <span className="text-sm font-medium text-gray-700">Active in current program</span>
            </label>
          )}
        />

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="secondary" fullWidth onClick={() => navigate('/library')}>
            Cancel
          </Button>
          <Button type="submit" fullWidth disabled={saveExercise.isPending}>
            {saveExercise.isPending ? 'Saving…' : 'Save Exercise'}
          </Button>
        </div>
      </form>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  )
}

const inputClass =
  'w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400'
