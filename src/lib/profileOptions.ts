import type { ConsentKind, Goal, Experience, Gender, ProfileInput, UnitSystem } from '../types/profile'

export const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: 'male', label: 'Pria' },
  { value: 'female', label: 'Wanita' },
]

export const GOAL_OPTIONS: { value: Goal; label: string; hint: string }[] = [
  { value: 'muscle_gain', label: 'Menambah otot', hint: 'Otot dan kekuatan' },
  { value: 'fat_loss', label: 'Menurunkan lemak', hint: 'Jeda lebih singkat' },
  { value: 'general_health', label: 'Kesehatan umum', hint: 'Latihan seimbang' },
]

export const EXPERIENCE_OPTIONS: { value: Experience; label: string }[] = [
  { value: 'beginner', label: 'Pemula' },
  { value: 'intermediate', label: 'Menengah' },
  { value: 'advanced', label: 'Mahir' },
]

export const SESSION_MINUTES_OPTIONS = [30, 45, 60, 90] as const

export const UNIT_SYSTEM_OPTIONS: { value: UnitSystem; label: string }[] = [
  { value: 'metric', label: 'Metrik, cm dan kg' },
  { value: 'imperial', label: 'Imperial, inci dan pon' },
]

export const EQUIPMENT_OPTIONS = [
  'barbell',
  'body weight',
  'cable',
  'chest press machine',
  'dumbbell',
  'elliptical machine',
  'exercise bike',
  'ez barbell',
  'kettlebell',
  'leverage machine',
  'rope',
  'sled machine',
  'smith machine',
  'trap bar',
  'treadmill',
  'weighted',
  'wheel roller',
] as const

export const INJURY_OPTIONS: { value: string; label: string }[] = [
  { value: 'knee', label: 'Lutut' },
  { value: 'lower back', label: 'Punggung bawah' },
  { value: 'shoulder', label: 'Sendi bahu' },
  { value: 'elbow', label: 'Siku' },
  { value: 'wrist', label: 'Pergelangan tangan' },
  { value: 'ankle', label: 'Pergelangan kaki' },
  { value: 'hip', label: 'Pinggul' },
  { value: 'neck', label: 'Leher' },
  { value: 'chest', label: 'Dada' },
  { value: 'back', label: 'Punggung' },
  { value: 'abs', label: 'Perut' },
  { value: 'biceps', label: 'Bisep' },
  { value: 'triceps', label: 'Trisep' },
  { value: 'forearms', label: 'Lengan bawah' },
  { value: 'glutes', label: 'Bokong' },
  { value: 'quadriceps', label: 'Paha depan' },
  { value: 'hamstrings', label: 'Paha belakang' },
  { value: 'calves', label: 'Betis' },
  { value: 'acl', label: 'ACL' },
  { value: 'meniscus', label: 'Meniskus' },
  { value: 'rotator cuff', label: 'Rotator cuff' },
  { value: 'sciatica', label: 'Saraf skiatik' },
  { value: 'tennis elbow', label: 'Tennis elbow' },
]

export const CONSENT_OPTIONS: {
  value: ConsentKind
  label: string
  description: string
  requiredForInjuries?: boolean
}[] = [
  {
    value: 'health_data_processing',
    label: 'Data kesehatan',
    description:
      'Wajib jika Anda mencatat cedera. Mencabut izin ini menghapus cedera yang tersimpan.',
    requiredForInjuries: true,
  },
  {
    value: 'research_analytics',
    label: 'Riset produk',
    description:
      'Data penggunaan tanpa nama untuk memperbaiki JYMZ. Semua fitur tetap jalan tanpa izin ini.',
  },
  {
    value: 'trainer_sharing',
    label: 'Berbagi dengan trainer',
    description:
      'Mengizinkan trainer yang Anda undang melihat program dan catatan latihan.',
  },
  {
    value: 'marketing',
    label: 'Kabar produk',
    description: 'Email tentang JYMZ. Bisa dicabut kapan saja.',
  },
]

export function browserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jakarta'
  } catch {
    return 'Asia/Jakarta'
  }
}

export function defaultProfileInput(): ProfileInput {
  return {
    gender: 'male',
    height_cm: 170,
    weight_kg: 65,
    goal: 'general_health',
    experience: 'beginner',
    session_minutes: 60,
    timezone: browserTimezone(),
    locale: 'id-ID',
    unit_system: 'metric',
  }
}

const EQUIPMENT_LABELS: Record<string, string> = {
  barbell: 'Barbel',
  'body weight': 'Tanpa alat',
  cable: 'Mesin kabel',
  'chest press machine': 'Mesin chest press',
  dumbbell: 'Dumbel',
  'elliptical machine': 'Elliptical',
  'exercise bike': 'Sepeda statis',
  'ez barbell': 'Barbel EZ',
  'leverage machine': 'Mesin beban',
  rope: 'Tali',
  'sled machine': 'Mesin sled',
  'smith machine': 'Smith machine',
  weighted: 'Beban tambahan',
  'wheel roller': 'Ab wheel',
}

export function equipmentLabel(value: string): string {
  return EQUIPMENT_LABELS[value] ?? value.charAt(0).toUpperCase() + value.slice(1)
}

export function injuryLabel(value: string): string {
  const found = INJURY_OPTIONS.find((item) => item.value === value)
  return found?.label || value
}
