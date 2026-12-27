export const BODY_PART_OPTIONS = [
  'neck',
  'shoulders',
  'chest',
  'back',
  'abs',
  'biceps',
  'triceps',
  'forearms',
  'glutes',
  'quadriceps',
  'hamstrings',
  'calves',
  'cardio',
] as const

export const AVAILABLE_DAYS_OPTIONS = [1, 2, 3, 4, 5] as const
export const SHARE_EXPIRY_OPTIONS = [1, 7, 30, 90] as const

const BODY_PART_LABELS: Record<string, string> = {
  neck: 'Leher',
  shoulders: 'Bahu',
  chest: 'Dada',
  back: 'Punggung',
  abs: 'Perut',
  biceps: 'Bisep',
  triceps: 'Trisep',
  forearms: 'Lengan bawah',
  glutes: 'Bokong',
  quadriceps: 'Paha depan',
  hamstrings: 'Paha belakang',
  calves: 'Betis',
  cardio: 'Kardio',
}

const FOCUS_LABELS: Record<string, string> = {
  ...BODY_PART_LABELS,
  fullbody: 'Seluruh tubuh',
  upper: 'Tubuh atas',
  lower: 'Tubuh bawah',
  push: 'Otot dorong',
  pull: 'Otot tarik',
  legs: 'Kaki',
  'male focus': 'Fokus pria',
  'female focus': 'Fokus wanita',
}

const SPLIT_LABELS: Record<string, string> = {
  fullbody: 'seluruh tubuh',
  upperlower: 'tubuh atas dan bawah',
  ppl: 'dorong, tarik, dan kaki',
  'ppl+focus': 'dorong, tarik, kaki, dan prioritas',
  'upperlower+focus': 'tubuh atas, tubuh bawah, dan prioritas',
}

const BMI_LABELS: Record<string, string> = {
  Underweight: 'Berat badan kurang',
  Normal: 'Normal',
  Overweight: 'Berat badan lebih',
  'Obese I': 'Obesitas tingkat 1',
  'Obese II': 'Obesitas tingkat 2',
  'Obese III': 'Obesitas tingkat 3',
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

/** Dataset names carry brackets and dashes, as in "bridge - mountain climber (cross body)". */
export function exerciseName(value: string): string {
  return capitalize(value.replace(/\s*\(([^)]*)\)/g, ', $1').replace(/ - /g, ', '))
}

export function bodyPartLabel(value: string): string {
  return BODY_PART_LABELS[value] ?? capitalize(value)
}

export function focusLabel(value: string): string {
  return FOCUS_LABELS[value] ?? capitalize(value)
}

export function splitLabel(value: string): string {
  return SPLIT_LABELS[value] ?? value
}

export function bmiLabel(value: string): string {
  return BMI_LABELS[value] ?? value
}

/** The server names a session "Program - Day 2". */
export function sessionTitle(value: string): string {
  return value.replace(/ - Day (\d+)$/, ', hari $1')
}

/** The server writes "day_1: fokus 'legs' diganti menjadi 'cardio' karena cedera." */
export function warningLabel(value: string): string {
  const match = /^day_(\d+): fokus '(.+)' diganti menjadi '(.+)' karena cedera\.$/.exec(value)
  if (!match) return value
  const [, day = '', from = '', to = ''] = match
  return `Hari ${day} diganti dari ${focusLabel(from)} ke ${focusLabel(to)} karena cedera.`
}

export function formatDate(value: string): string {
  return new Date(value).toLocaleString()
}
