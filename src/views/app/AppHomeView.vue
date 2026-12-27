<template>
  <div class="page">
    <h1 class="sr-only">Hari ini</h1>

    <div v-if="auth.me && !auth.profileComplete" class="note note--warn callout" role="status">
      <div>
        <strong>Profil belum lengkap</strong>
        <p>Isi tinggi, berat, alat, dan cedera supaya programnya aman untuk Anda.</p>
      </div>
      <AppButton size="sm" @click="router.push('/app/onboarding')">Lengkapi profil</AppButton>
    </div>

    <GuestPlanOffer v-if="auth.profileComplete" />

    <p v-if="stale && savedAt && !refreshing" class="note">
      Ini data terakhir dari pukul {{ savedAtLabel }}. Muat ulang saat koneksi stabil.
    </p>

    <div v-if="loading" class="days" aria-busy="true" aria-label="Memuat hari ini">
      <Skeleton height="420px" class="days__loading" />
      <div class="days__rest">
        <Skeleton height="172px" />
        <Skeleton height="172px" />
      </div>
    </div>

    <ErrorState
      v-else-if="error && !hasData"
      title="Hari ini belum bisa dimuat"
      :message="error"
      retry-label="Coba lagi"
      @retry="refresh"
    />

    <template v-else>
      <div v-if="activeWorkout || nextDay" class="days" :class="{ 'days--single': !otherDays.length }">
        <DayPanel
          v-if="activeWorkout"
          large
          :day="activeWorkout.day_number"
          :title="focusLabel(activeWorkout.focus)"
          :meta="`Sesi berjalan, ${activeWorkout.total_sets} set tercatat`"
          :image="activeImage"
        >
          <template #actions>
            <AppButton size="lg" @click="continueWorkout">
              <PhPlay :size="22" weight="fill" aria-hidden="true" />
              Lanjutkan sesi
            </AppButton>
          </template>
        </DayPanel>

        <DayPanel
          v-else-if="nextDay"
          large
          :day="nextDay.day"
          :title="focusLabel(nextDay.day_focus)"
          :meta="`Hari ${nextDay.day}, ${nextDay.exercises.length} latihan`"
          :image="nextDay.exercises[0]?.exercise_image"
        >
          <ul class="moves">
            <li v-for="exercise in nextDay.exercises" :key="exercise.id">
              {{ exerciseName(exercise.exercise_name) }}
            </li>
          </ul>
          <template #actions>
            <AppButton size="lg" :loading="starting" @click="startNextSession">
              <PhPlay v-if="!starting" :size="22" weight="fill" aria-hidden="true" />
              Mulai sesi
            </AppButton>
          </template>
        </DayPanel>

        <div v-if="otherDays.length" class="days__rest" :class="{ 'days__rest--grid': otherDays.length > 2 }">
          <DayPanel
            v-for="item in otherDays"
            :key="item.day"
            :day="item.day"
            :title="focusLabel(item.day_focus)"
            :meta="`Hari ${item.day}, ${item.exercises.length} latihan`"
            :image="item.exercises[0]?.exercise_image"
            :to="`/app/plans/${plan?.id}?day=${item.day}`"
          />
        </div>
      </div>

      <EmptyState
        v-else
        title="Belum ada program"
        description="Buat program dari profil Anda. Sesi berikutnya akan tampil di sini."
      >
        <template #icon><PhCalendarDots :size="40" /></template>
        <template #action>
          <AppButton @click="router.push('/app/plans/new')">
            <PhPlus :size="20" aria-hidden="true" />
            Buat program
          </AppButton>
        </template>
      </EmptyState>

      <p v-if="startError" class="note note--error" role="alert">{{ startError }}</p>
      <p v-if="error && hasData" class="note note--error" role="alert">
        Sebagian data gagal diperbarui. {{ error }}
      </p>

      <div v-if="plan || recentWorkouts.length" class="split week">
        <section aria-labelledby="week-title">
          <h2 id="week-title" class="week__line">
            <template v-if="week?.workouts_completed">
              {{ week.workouts_completed }} sesi minggu ini, total beban {{ formatKg(week.total_volume_kg) }}
            </template>
            <template v-else>Belum ada sesi minggu ini</template>
          </h2>
          <p class="hint">
            <template v-if="week?.total_sets">
              {{ week.total_sets }} set dalam {{ formatDuration(week.duration_seconds) }}.
            </template>
            <template v-if="streakDays > 1">Anda latihan {{ streakDays }} hari berturut-turut.</template>
            <template v-if="workoutsLast28Days">{{ workoutsLast28Days }} sesi dalam 4 minggu terakhir.</template>
          </p>
          <AppButton variant="secondary" class="week__refresh" :loading="refreshing" @click="refresh">
            <PhArrowsClockwise v-if="!refreshing" :size="20" aria-hidden="true" />
            Muat ulang
          </AppButton>
        </section>

        <section v-if="recentWorkouts.length" aria-labelledby="recent-title">
          <div class="section-head">
            <h2 id="recent-title">Sesi terakhir</h2>
            <RouterLink to="/app/workouts" class="text-link">Semua</RouterLink>
          </div>
          <SessionRow v-for="session in recentWorkouts" :key="session.id" :workout="session" />
        </section>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { PhArrowsClockwise, PhCalendarDots, PhPlay, PhPlus } from '@phosphor-icons/vue'
import DayPanel from '../../components/plans/DayPanel.vue'
import SessionRow from '../../components/progress/SessionRow.vue'
import GuestPlanOffer from '../../components/plans/GuestPlanOffer.vue'
import AppButton from '../../components/ui-v2/AppButton.vue'
import EmptyState from '../../components/ui-v2/EmptyState.vue'
import ErrorState from '../../components/ui-v2/ErrorState.vue'
import Skeleton from '../../components/ui-v2/Skeleton.vue'
import { plansService } from '../../api/plansService'
import { progressService } from '../../api/progressService'
import { workoutsService } from '../../api/workoutsService'
import { readHomeCache, writeHomeCache } from '../../lib/homeCache'
import { exerciseName, focusLabel } from '../../lib/planOptions'
import { browserTimezone } from '../../lib/profileOptions'
import { useAuthStore } from '../../stores/authStore'
import { useWorkoutStore } from '../../stores/workoutStore'
import type { Plan, PlanDay } from '../../types/plans'
import type { InsightsResponse } from '../../types/progress'
import type { WorkoutSummary } from '../../types/workouts'

const auth = useAuthStore()
const workoutStore = useWorkoutStore()
const router = useRouter()

const loading = ref(true)
const refreshing = ref(false)
const stale = ref(false)
const error = ref('')
const savedAt = ref<string | null>(null)
const activeWorkout = ref<WorkoutSummary | null>(null)
const lastCompletedDay = ref<number | null>(null)
const recentWorkouts = ref<WorkoutSummary[]>([])
const plan = ref<Plan | null>(null)
const insights = ref<InsightsResponse | null>(null)
const starting = ref(false)
const startError = ref('')

const hasData = computed(
  () => Boolean(activeWorkout.value || plan.value || insights.value),
)
const week = computed(() => insights.value?.current_week ?? null)
const streakDays = computed(() => insights.value?.streak_days ?? 0)
const workoutsLast28Days = computed(() => insights.value?.workouts_last_28_days ?? 0)

const nextDay = computed<PlanDay | null>(() => {
  const days = plan.value?.days ?? []
  if (!days.length) return null
  const last = lastCompletedDay.value
  const nextNumber = last ? (last % days.length) + 1 : 1
  return days.find((day) => day.day === nextNumber) ?? days[0] ?? null
})

const currentDay = computed(() => activeWorkout.value?.day_number ?? nextDay.value?.day)
const otherDays = computed(() =>
  (plan.value?.days ?? []).filter((day) => day.day !== currentDay.value),
)

// The session summary has no pictures, so take one from the program it came from.
const activeImage = computed(() => {
  const session = activeWorkout.value
  if (!session || session.plan_id !== plan.value?.id) return null
  const day = plan.value?.days.find((item) => item.day === session.day_number)
  return day?.exercises[0]?.exercise_image ?? null
})

const savedAtLabel = computed(() => {
  if (!savedAt.value) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(savedAt.value))
})

function formatKg(value: number): string {
  return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(value)} kg`
}

function formatDuration(seconds: number): string {
  if (!seconds) return '0 menit'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} menit`
  const hours = Math.floor(minutes / 60)
  return `${hours} jam ${minutes % 60} menit`
}

function hydrateCache(): void {
  const cached = readHomeCache()
  if (!cached) return
  activeWorkout.value = cached.activeWorkout
  lastCompletedDay.value = cached.lastCompletedDay
  recentWorkouts.value = cached.recentWorkouts ?? []
  plan.value = cached.plan
  insights.value = cached.insights
  savedAt.value = cached.savedAt
  stale.value = true
  loading.value = false
}

async function refresh(): Promise<void> {
  if (!hasData.value) loading.value = true
  refreshing.value = true
  error.value = ''
  startError.value = ''

  const zone = browserTimezone()
  const [workoutsResult, plansResult, insightsResult] = await Promise.allSettled([
    workoutsService.list(undefined, 10),
    plansService.list(),
    progressService.getInsights(zone),
  ])

  let failures = 0
  let successes = 0

  if (workoutsResult.status === 'fulfilled') {
    successes += 1
    const items = workoutsResult.value.items
    activeWorkout.value = items.find((item) => item.status === 'in_progress') ?? null
    recentWorkouts.value = items
      .filter((item) => item.status === 'completed')
      .slice(0, 3)
    const lastCompleted = items.find(
      (item) => item.status === 'completed' && typeof item.day_number === 'number',
    )
    lastCompletedDay.value = lastCompleted?.day_number ?? null
  } else {
    failures += 1
  }

  if (plansResult.status === 'fulfilled') {
    successes += 1
    const first = plansResult.value.items[0]
    if (!first) {
      plan.value = null
    } else {
      try {
        plan.value = await plansService.get(first.id)
      } catch {
        failures += 1
        // Keep the cached plan if its detail cannot be refreshed.
      }
    }
  } else {
    failures += 1
  }

  if (insightsResult.status === 'fulfilled') {
    successes += 1
    insights.value = insightsResult.value
  } else {
    failures += 1
  }

  if (successes > 0) {
    stale.value = failures > 0
    const now = new Date().toISOString()
    savedAt.value = now
    writeHomeCache({
      activeWorkout: activeWorkout.value,
      lastCompletedDay: lastCompletedDay.value,
      recentWorkouts: recentWorkouts.value,
      plan: plan.value,
      insights: insights.value,
    })
  } else if (!hasData.value) {
    error.value = 'Server belum merespons. Data hari ini belum tersedia.'
  } else {
    stale.value = true
    error.value = 'Server belum merespons. Menampilkan data terakhir.'
  }

  loading.value = false
  refreshing.value = false
}

function continueWorkout(): void {
  if (activeWorkout.value) {
    void router.push(`/app/workouts/${activeWorkout.value.id}`)
  }
}

async function startNextSession(): Promise<void> {
  if (!plan.value || !nextDay.value) return
  starting.value = true
  startError.value = ''
  try {
    const workout = await workoutStore.start({
      plan_id: plan.value.id,
      day: nextDay.value.day,
      plan_version: plan.value.current_version,
      timezone: browserTimezone(),
    })
    if (workout) {
      await router.push(`/app/workouts/${workout.id}`)
    } else {
      startError.value = workoutStore.error || 'Gagal memulai sesi. Coba lagi.'
    }
  } finally {
    starting.value = false
  }
}

onMounted(() => {
  hydrateCache()
  void refresh()
})
</script>

<style scoped>
.callout {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
}

.days {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
  gap: 12px;
}

.days--single {
  grid-template-columns: minmax(0, 1fr);
}

.days__rest {
  display: grid;
  gap: 12px;
}

.days__rest > * {
  min-width: 0;
}

.moves {
  display: none;
  margin: 20px 0 0;
  padding: 0;
  list-style: none;
}

.week {
  margin-top: 20px;
}

.week__line {
  max-width: 17ch;
  margin: 0 0 14px;
  font-size: var(--text-h1);
}

.week__refresh {
  margin-top: 20px;
}

@media (min-width: 1024px) {
  .days__rest--grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .days__rest--grid > :deep(.day-panel) .day-panel__copy {
    max-width: 100%;
  }

  .days__rest--grid > :deep(.day-panel) .day-panel__figure {
    width: 84%;
    height: 54%;
  }

  .days__rest--grid > :last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }

  .moves {
    display: grid;
    gap: 2px;
    max-width: 58%;
  }
}

@media (max-width: 1023px) {
  .days {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (min-width: 640px) and (max-width: 1023px) {
  .days__rest {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
