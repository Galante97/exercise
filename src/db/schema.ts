export type Category = 'mobility' | 'activation' | 'strength' | 'stability'

export type BodyRegion = 'back' | 'hips' | 'shoulder' | 'neck' | 'feet_ankles' | 'core'

export type MovementGoal =
  | 'core_endurance'
  | 'scap_control'
  | 'hip_internal_rotation'
  | 'ankle_mobility'
  | 'glute_strength'
  | 'anti_rotation'
  | 'pelvic_control'
  | 'foot_arch_control'
  | 'thoracic_mobility'
  | 'hip_flexor_length'
  | 'adductor_control'
  | 'spinal_decompression'
  | 'shoulder_mobility'
  | 'posterior_chain'
  | 'neck_stability'

export type ResistanceType =
  | 'bodyweight'
  | 'dumbbell'
  | 'kettlebell'
  | 'cable'
  | 'machine'
  | 'band'
  | 'barbell'

export type CompensationFlag =
  | 'neck_took_over'
  | 'upper_traps_took_over'
  | 'low_back_took_over'
  | 'feet_spun_out'
  | 'pelvis_shifted'
  | 'left_side_weaker'
  | 'right_side_compensating'

export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'

export interface Exercise {
  id: string
  name: string
  category: Category
  bodyRegion: BodyRegion
  movementGoal?: MovementGoal
  difficultyLevel: 1 | 2 | 3 | 4 | 5
  description: string
  cues: string[]
  warnings: string[]
  notes: string
  defaultSets: number
  defaultRepMin: number
  defaultRepMax: number
  defaultHoldSeconds?: number
  defaultResistanceType?: ResistanceType
  videoUrl?: string
  progressionRuleId?: string
  previousExerciseId?: string
  nextExerciseId?: string
  isActive: boolean
}

export interface ProgressionRule {
  id: string
  name: string
  targetTopRangeRequired: number
  requiredSuccessfulSessions: number
  blockIfPainLogged: boolean
  allowSoreness: boolean
  notes?: string
}

export interface ExerciseLog {
  id: string
  date: string
  exerciseId: string
  setsCompleted: number
  repsPerSet: number[]
  holdSecondsPerSet?: number[]
  weight?: number
  bandLevel?: string
  painLevel: number
  sorenessLevel: number
  compensationFlags: CompensationFlag[]
  leftRightDifference?: string
  notes: string
  completedSuccessfully: boolean
}

export interface ProgramDay {
  id: string
  name: string
  notes: string
  assignedExercises: string[]
  scheduledDays: DayOfWeek[]
}

export interface SymptomCheckIn {
  id: string
  date: string
  backPain: number
  shoulderPain: number
  neckTrapTension: number
  sittingTolerance: number
  generalNotes: string
}

export interface DevNote {
  id: string
  createdAt: string  // ISO timestamp
  text: string
}

export interface LogDraft {
  exerciseId: string
  sets: SetDraft[]
  painLevel: number
  sorenessLevel: number
  compensationFlags: CompensationFlag[]
  notes: string
  completedSuccessfully: boolean
}

export interface SetDraft {
  reps: number | null
  holdSeconds: number | null
  weight: number | null
  bandLevel: string | null
  completed: boolean
}

export const COMPENSATION_FLAG_LABELS: Record<CompensationFlag, string> = {
  neck_took_over: 'Neck took over',
  upper_traps_took_over: 'Upper traps took over',
  low_back_took_over: 'Low back took over',
  feet_spun_out: 'Feet spun out',
  pelvis_shifted: 'Pelvis shifted',
  left_side_weaker: 'Left side weaker',
  right_side_compensating: 'Right side compensating',
}

export const CATEGORY_LABELS: Record<Category, string> = {
  mobility: 'Mobility',
  activation: 'Activation',
  strength: 'Strength',
  stability: 'Stability',
}

export const BODY_REGION_LABELS: Record<BodyRegion, string> = {
  back: 'Back',
  hips: 'Hips',
  shoulder: 'Shoulder',
  neck: 'Neck',
  feet_ankles: 'Feet & Ankles',
  core: 'Core',
}
