<template>
  <div class="page">
    <header class="page-head">
      <div>
        <RouterLink to="/app/plans" class="back-link">
          <PhArrowLeft :size="18" aria-hidden="true" />
          Program
        </RouterLink>
        <h1>{{ plan?.title || 'Program' }}</h1>
        <p v-if="plan">
          {{ plan.days.length }} hari untuk {{ splitLabel(plan.split_type) }}<template v-if="plan.status !== 'active'">, diarsipkan</template>
        </p>
      </div>
      <div class="page-actions">
        <AppButton variant="secondary" :loading="planStore.exporting" @click="exportPdf">
          <PhDownloadSimple :size="18" aria-hidden="true" />
          Unduh PDF
        </AppButton>
        <AppButton variant="secondary" :loading="planStore.exporting" @click="exportIcs">
          <PhCalendarDots :size="18" aria-hidden="true" />
          Kalender
        </AppButton>
      </div>
    </header>

    <ErrorState
      v-if="planStore.error && !plan"
      title="Program tidak bisa dimuat"
      :message="planStore.error"
      @retry="loadPlan"
    />
    <p v-else-if="planStore.error" class="note note--error" role="alert">{{ planStore.error }}</p>
    <p v-if="planStore.notice" class="note note--ok" role="status">{{ planStore.notice }}</p>

    <div v-if="planStore.loadingPlan && !plan" aria-busy="true">
      <Skeleton height="520px" />
    </div>

    <template v-else-if="plan">
      <div v-if="plan.warnings.length" class="note note--warn" role="status">
        <p v-for="warning in plan.warnings" :key="warning">{{ warningLabel(warning) }}</p>
      </div>

      <WeekPlan v-model="activeDayNumber" :days="plan.days">
        <template #actions>
          <AppButton :loading="startingWorkout" @click="startWorkout">
            <PhPlay v-if="!startingWorkout" :size="18" weight="fill" aria-hidden="true" />
            Mulai sesi
          </AppButton>
          <AppButton variant="secondary" :disabled="planStore.saving" @click="regenerateDay">
            <PhArrowsClockwise :size="18" aria-hidden="true" />
            Acak ulang
          </AppButton>
        </template>
        <template #exercise="{ exercise }">
          <IconButton
            :label="exercise.locked ? `Buka kunci ${exerciseName(exercise.exercise_name)}` : `Kunci ${exerciseName(exercise.exercise_name)}`"
            :variant="exercise.locked ? 'solid' : 'secondary'"
            :disabled="planStore.saving"
            @click="toggleLock(exercise)"
          >
            <PhLock v-if="exercise.locked" :size="20" weight="fill" />
            <PhLockOpen v-else :size="20" />
          </IconButton>
          <IconButton
            :label="`Ganti ${exerciseName(exercise.exercise_name)}`"
            variant="secondary"
            :disabled="planStore.saving || exercise.locked"
            @click="swapExercise(exercise)"
          >
            <PhArrowsClockwise :size="20" />
          </IconButton>
        </template>
      </WeekPlan>

      <div class="split plan-more">
        <section aria-labelledby="share-title">
          <div class="section-head"><h2 id="share-title">Bagikan program</h2></div>
          <p class="hint">Siapa pun yang punya tautan bisa melihat program ini tanpa nama Anda.</p>
          <div class="share-form">
            <AppSelect v-model="shareDaysModel" label="Masa berlaku" :options="shareOptions" />
            <AppButton :disabled="planStore.saving" @click="createShare">Buat tautan</AppButton>
          </div>
          <div v-if="planStore.share" class="share-result">
            <AppInput label="Tautan" :model-value="frontendShareUrl" readonly />
            <p class="hint">Berakhir {{ formatDate(planStore.share.expires_at) }}</p>
            <div class="page-actions">
              <AppButton variant="secondary" size="sm" @click="copyShare">
                <PhCopy :size="18" aria-hidden="true" />
                Salin
              </AppButton>
              <AppButton variant="danger" size="sm" @click="revokeShare">Cabut</AppButton>
            </div>
          </div>
        </section>

        <section aria-labelledby="metadata-title">
          <div class="section-head"><h2 id="metadata-title">Ringkasan</h2></div>
          <dl class="facts">
            <div v-if="plan.bmi && plan.bmi_category"><dt>BMI</dt><dd>{{ plan.bmi.toLocaleString('id-ID', { maximumFractionDigits: 1 }) }}, {{ bmiLabel(plan.bmi_category) }}</dd></div>
            <div><dt>Versi</dt><dd>{{ plan.current_version }}</dd></div>
            <div><dt>Dibuat</dt><dd>{{ formatDate(plan.created_at) }}</dd></div>
            <div><dt>Diperbarui</dt><dd>{{ formatDate(plan.updated_at) }}</dd></div>
          </dl>
          <details v-if="planStore.versions.length">
            <summary>Riwayat versi</summary>
            <dl class="facts">
              <div v-for="version in planStore.versions" :key="version.version">
                <dt>Versi {{ version.version }}</dt><dd>{{ formatDate(version.created_at) }}</dd>
              </div>
            </dl>
          </details>
        </section>
      </div>

      <section aria-labelledby="feedback-title">
        <div class="section-head"><h2 id="feedback-title">Masukan dan keamanan</h2></div>
        <div class="feedback-grid">
          <FeedbackForm :plan-id="plan.id" title="Masukan program" />
          <SafetyReportForm
            v-if="planSafetyExercises.length"
            :plan-id="plan.id"
            :exercises="planSafetyExercises"
          />
        </div>
      </section>

      <section class="danger" aria-labelledby="danger-title">
        <div>
          <h2 id="danger-title">Hapus program</h2>
          <p class="hint">Program tidak bisa dikembalikan. Tautan yang pernah dibagikan ikut mati, catatan sesi tetap ada.</p>
        </div>
        <AppButton variant="danger" @click="deleteDialogOpen = true">
          <PhTrash :size="18" aria-hidden="true" />
          Hapus program
        </AppButton>
      </section>
    </template>

    <Dialog
      v-model:open="deleteDialogOpen"
      title="Hapus program ini?"
      description="Program tidak bisa dikembalikan. Tautan yang pernah dibagikan ikut mati, catatan sesi tetap ada."
      tone="danger"
      confirm-label="Hapus program"
      :loading="planStore.saving"
      @confirm="deletePlan"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  PhArrowLeft,
  PhPlay,
  PhCalendarDots,
  PhCopy,
  PhDownloadSimple,
  PhLock,
  PhLockOpen,
  PhArrowsClockwise,
  PhTrash,
} from '@phosphor-icons/vue'
import AppButton from '../../components/ui-v2/AppButton.vue'
import AppInput from '../../components/ui-v2/AppInput.vue'
import AppSelect from '../../components/ui-v2/AppSelect.vue'
import Dialog from '../../components/ui-v2/Dialog.vue'
import ErrorState from '../../components/ui-v2/ErrorState.vue'
import IconButton from '../../components/ui-v2/IconButton.vue'
import Skeleton from '../../components/ui-v2/Skeleton.vue'
import WeekPlan from '../../components/plans/WeekPlan.vue'
import FeedbackForm from '../../components/feedback/FeedbackForm.vue'
import SafetyReportForm from '../../components/feedback/SafetyReportForm.vue'
import {
  bmiLabel,
  exerciseName,
  SHARE_EXPIRY_OPTIONS,
  splitLabel,
  warningLabel,
} from '../../lib/planOptions'
import { usePlanStore } from '../../stores/planStore'
import { useProfileStore } from '../../stores/profileStore'
import { useWorkoutStore } from '../../stores/workoutStore'
import type { UiOption } from '../../components/ui-v2'
import type { SafetyExercise } from '../../types/feedback'
import type { PlanExercise } from '../../types/plans'

const route = useRoute()
const router = useRouter()
const planStore = usePlanStore()
const profileStore = useProfileStore()
const workoutStore = useWorkoutStore()

const planId = computed(() => String(route.params.planId))
const plan = computed(() => planStore.plan)
const activeDayNumber = ref(1)
const shareDays = ref(7)
const deleteDialogOpen = ref(false)
const startingWorkout = ref(false)

const activeDay = computed(() => {
  const days = plan.value?.days ?? []
  return days.find((day) => day.day === activeDayNumber.value) ?? days[0] ?? null
})

const shareOptions: UiOption[] = SHARE_EXPIRY_OPTIONS.map((days) => ({
  value: String(days),
  label: `${days} hari`,
}))

const shareDaysModel = computed({
  get: () => String(shareDays.value),
  set: (value: string) => {
    shareDays.value = Number(value)
  },
})

const planSafetyExercises = computed<SafetyExercise[]>(() => {
  if (!plan.value) return []
  return plan.value.days.flatMap((day) =>
    day.exercises.map((exercise) => ({
      id: `${day.day}-${exercise.id}`,
      label: `Hari ${day.day}, ${exerciseName(exercise.exercise_name)}`,
      exerciseId: exercise.exercise_id,
      planExerciseId: exercise.id,
    })),
  )
})

const frontendShareUrl = computed(() => {
  if (!planStore.share) return ''
  return `${window.location.origin}/shared/${planStore.share.token}`
})

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

async function loadPlan() {
  await planStore.load(planId.value)
  const days = plan.value?.days ?? []
  const wanted = days.find((day) => day.day === Number(route.query.day)) ?? days[0]
  if (wanted) activeDayNumber.value = wanted.day
}

async function reloadVersions() {
  await planStore.loadVersions(planId.value)
}

async function toggleLock(exercise: PlanExercise) {
  if (!plan.value) return
  const ok = await planStore.update(planId.value, {
    action: 'lock',
    expected_revision: plan.value.revision,
    plan_exercise_id: exercise.id,
    locked: !exercise.locked,
  })
  if (ok) await reloadVersions()
}

async function swapExercise(exercise: PlanExercise) {
  if (!plan.value) return
  const ok = await planStore.update(planId.value, {
    action: 'swap',
    expected_revision: plan.value.revision,
    plan_exercise_id: exercise.id,
  })
  if (ok) await reloadVersions()
}

async function regenerateDay() {
  if (!plan.value || !activeDay.value) return
  const ok = await planStore.update(planId.value, {
    action: 'regenerate_day',
    expected_revision: plan.value.revision,
    day: activeDay.value.day,
  })
  if (ok) await reloadVersions()
}

async function startWorkout() {
  if (!plan.value || !activeDay.value) return
  startingWorkout.value = true
  try {
    await profileStore.load()
    const workout = await workoutStore.start({
      plan_id: plan.value.id,
      day: activeDay.value.day,
      plan_version: plan.value.current_version,
      timezone: profileStore.profile?.timezone ?? 'UTC',
      client_session_id: crypto.randomUUID(),
    })
    if (workout) {
      await router.push({
        name: 'app-workout-detail',
        params: { workoutId: workout.id },
      })
    }
  } finally {
    startingWorkout.value = false
  }
}

async function createShare() {
  const ok = await planStore.createShare(planId.value, shareDays.value)
  if (ok) await copyShare()
}

async function copyShare() {
  if (!frontendShareUrl.value) return
  try {
    await navigator.clipboard.writeText(frontendShareUrl.value)
    planStore.notice = 'Tautan disalin.'
  } catch {
    planStore.notice = 'Tautan siap. Salin dari kolom di bawah.'
  }
}

async function revokeShare() {
  const ok = await planStore.revokeShare(planId.value)
  if (ok) planStore.notice = 'Tautan dicabut.'
}

async function exportPdf() {
  await planStore.downloadPdf(planId.value)
}

async function exportIcs() {
  await planStore.downloadIcs(planId.value)
}

async function deletePlan() {
  const ok = await planStore.remove(planId.value)
  if (ok) {
    deleteDialogOpen.value = false
    await router.replace({ name: 'app-plans' })
  }
}

onMounted(async () => {
  await loadPlan()
  await reloadVersions()
})
</script>

<style scoped>
.plan-more {
  margin-top: 28px;
}

.share-form {
  display: grid;
  grid-template-columns: minmax(0, 220px) auto;
  justify-content: start;
  align-items: end;
  gap: 12px;
  margin-top: 16px;
}

.share-result {
  display: grid;
  max-width: 560px;
  gap: 8px;
  margin-top: 20px;
}

.feedback-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  gap: 12px;
}

.danger {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 32px;
  padding-top: 24px;
  border-top: 1px solid var(--color-line);
}

.danger h2 {
  margin: 0 0 6px;
  font-size: var(--text-h3);
}

details {
  margin-top: 8px;
}

summary {
  min-height: var(--touch-target);
  cursor: pointer;
  font-weight: 600;
  line-height: var(--touch-target);
}
</style>
