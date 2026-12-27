<template>
  <div class="page workout">
    <div v-if="workoutStore.loadingWorkout && !workout" aria-busy="true">
      <Skeleton height="420px" />
    </div>

    <template v-else-if="workout">
      <header class="stage" :class="dayTone(workout.day_number)">
        <div class="stage__bar">
          <RouterLink to="/app/workouts" class="stage__back">
            <PhArrowLeft :size="22" aria-hidden="true" />
            <span>Riwayat sesi</span>
          </RouterLink>
          <h1>{{ sessionTitle(workout.title) }}</h1>
          <AppButton
            v-if="isInProgress"
            size="sm"
            :disabled="workoutStore.saving"
            @click="completeSheetOpen = true"
          >
            Selesaikan sesi
          </AppButton>
          <span v-else class="stage__status">{{ statusLabel }}</span>
        </div>

        <div v-if="activeExercise" class="stage__body">
          <ExerciseFigure :key="activeExercise.exercise_id" eager :src="activeExercise.exercise_image" class="stage__figure" />
          <div class="stage__copy">
            <h2>{{ exerciseName(activeExercise.exercise_name) }}</h2>
            <p>{{ [bodyPartLabel(activeExercise.body_part), ...activeExercise.equipment.map(equipmentLabel)].join(', ') }}</p>
            <AppButton
              v-if="isInProgress"
              variant="secondary"
              size="sm"
              class="stage__swap"
              @click="openSubstitute(activeExercise)"
            >
              <PhArrowsClockwise :size="20" aria-hidden="true" />
              <span>Ganti latihan</span>
            </AppButton>
          </div>
        </div>

        <nav class="stage__moves" aria-label="Latihan dalam sesi">
          <button
            v-for="(exercise, index) in workout.exercises"
            :key="exercise.id"
            type="button"
            :aria-label="`${index + 1}, ${exerciseName(exercise.exercise_name)}, ${exercise.sets.length} set`"
            :aria-current="activeExerciseId === exercise.id ? 'step' : undefined"
            @click="activeExerciseId = exercise.id"
          >
            <PhCheck v-if="exercise.sets.length && activeExerciseId !== exercise.id" :size="22" aria-hidden="true" />
            <template v-else>{{ index + 1 }}</template>
          </button>
        </nav>
      </header>

      <div v-if="workoutStore.offline || workoutStore.pendingCount" class="note note--warn pending" role="status">
        <div>
          <strong>{{ workoutStore.offline ? 'Anda sedang offline' : 'Ada perubahan yang belum terkirim' }}</strong>
          <p>{{ workoutStore.pendingCount }} perubahan tersimpan di perangkat ini.</p>
        </div>
        <AppButton size="sm" :loading="workoutStore.syncing" @click="syncNow">Kirim sekarang</AppButton>
      </div>
      <p v-if="workoutStore.error" class="note note--error" role="alert">{{ workoutStore.error }}</p>
      <p v-if="workoutStore.notice" class="note note--ok" role="status">{{ workoutStore.notice }}</p>

      <div class="split">
        <div v-if="activeExercise" class="log">
          <div v-if="restRunning" class="rest" role="timer" aria-label="Istirahat">
            <PhTimer :size="28" aria-hidden="true" />
            <strong>{{ restLabel }}</strong>
            <span class="rest__copy">Istirahat</span>
            <AppButton variant="ghost" size="sm" aria-label="Tambah 30 detik" @click="addRest(30)">
              <PhPlus :size="20" aria-hidden="true" />
              30 detik
            </AppButton>
            <AppButton variant="ghost" size="sm" @click="stopRest">Lewati</AppButton>
            <span class="rest__track" aria-hidden="true"><span :style="{ transform: `scaleX(${restPercent / 100})` }" /></span>
          </div>

          <form v-if="isInProgress" class="editor" @submit.prevent="addSet(activeExercise)">
            <p class="editor__title">
              Set {{ nextSetNumber(activeExercise) }}<template v-if="lastSet">, sebelumnya {{ setLabel(lastSet) }}</template>
            </p>

            <div class="steppers">
              <div class="stepper">
                <label :for="`weight-${activeExercise.id}`">Beban dalam kg</label>
                <div>
                  <IconButton label="Kurangi beban" variant="solid" size="lg" @click="adjustDraft('weight_kg', -2.5, 0)">
                    <PhMinus :size="24" />
                  </IconButton>
                  <input
                    :id="`weight-${activeExercise.id}`"
                    v-model.number="draftFor(activeExercise.id).weight_kg"
                    type="number"
                    min="0"
                    step="0.5"
                    inputmode="decimal"
                  />
                  <IconButton label="Tambah beban" variant="solid" size="lg" @click="adjustDraft('weight_kg', 2.5, 0)">
                    <PhPlus :size="24" />
                  </IconButton>
                </div>
              </div>

              <div class="stepper">
                <label :for="`reps-${activeExercise.id}`">Repetisi</label>
                <div>
                  <IconButton label="Kurangi repetisi" variant="solid" size="lg" @click="adjustDraft('reps', -1)">
                    <PhMinus :size="24" />
                  </IconButton>
                  <input
                    :id="`reps-${activeExercise.id}`"
                    v-model.number="draftFor(activeExercise.id).reps"
                    type="number"
                    min="0"
                    inputmode="numeric"
                  />
                  <IconButton label="Tambah repetisi" variant="solid" size="lg" @click="adjustDraft('reps', 1)">
                    <PhPlus :size="24" />
                  </IconButton>
                </div>
              </div>
            </div>

            <div class="effort" role="group" aria-label="Tingkat usaha RPE">
              <span>Tingkat usaha RPE, 10 paling berat</span>
              <div class="effort__row">
                <Chip
                  v-for="value in [6, 7, 8, 9, 10]"
                  :key="value"
                  :selected="draftFor(activeExercise.id).rpe === value"
                  @toggle="toggleRpe(activeExercise.id, value)"
                >
                  {{ value }}
                </Chip>
              </div>
            </div>

            <textarea
              v-if="notesVisible"
              v-model.trim="draftFor(activeExercise.id).notes"
              class="ui-v2-control"
              rows="2"
              :aria-label="`Catatan set untuk ${exerciseName(activeExercise.exercise_name)}`"
              placeholder="Contoh repetisi terakhir terasa berat"
            />

            <div class="editor__actions">
              <AppButton type="submit" size="lg" :loading="workoutStore.saving">
                <PhCheck v-if="!workoutStore.saving" :size="22" aria-hidden="true" />
                Catat set
              </AppButton>
              <AppButton variant="ghost" size="lg" @click="notesVisible = !notesVisible">
                {{ notesVisible ? 'Sembunyikan catatan' : 'Tambah catatan' }}
              </AppButton>
            </div>
          </form>

          <section :aria-label="`Set untuk ${exerciseName(activeExercise.exercise_name)}`">
            <p class="sets__count">
              {{ activeExercise.sets.length ? `${activeExercise.sets.length} set tercatat` : 'Belum ada set tercatat' }}
            </p>
            <ol class="sets">
              <li v-for="set in activeExercise.sets" :key="set.id">
                <form v-if="editingSetId === set.id" class="set-edit" @submit.prevent="saveEdit(set)">
                  <label>
                    Beban
                    <input v-model.number="editDraft.weight_kg" type="number" min="0" step="0.5" class="ui-v2-control" :aria-label="`Beban set ${set.set_number}`" />
                  </label>
                  <label>
                    Kali
                    <input v-model.number="editDraft.reps" type="number" min="0" class="ui-v2-control" :aria-label="`Repetisi set ${set.set_number}`" />
                  </label>
                  <label>
                    RPE
                    <input v-model.number="editDraft.rpe" type="number" min="1" max="10" step="0.5" class="ui-v2-control" :aria-label="`RPE set ${set.set_number}`" />
                  </label>
                  <label class="set-edit__notes">
                    Catatan
                    <input v-model.trim="editDraft.notes" type="text" class="ui-v2-control" :aria-label="`Catatan set ${set.set_number}`" />
                  </label>
                  <div class="set-edit__actions">
                    <AppButton type="submit" size="sm">Simpan</AppButton>
                    <AppButton size="sm" variant="ghost" @click="editingSetId = null">Batal</AppButton>
                  </div>
                </form>
                <template v-else>
                  <span class="sets__number" aria-hidden="true">{{ set.set_number }}</span>
                  <span class="sets__copy">
                    <strong>{{ setLabel(set) }}</strong>
                    <span v-if="set.rpe || set.notes">{{ [set.rpe ? `RPE ${set.rpe}` : '', set.notes].filter(Boolean).join(', ') }}</span>
                  </span>
                  <span v-if="isInProgress" class="sets__actions">
                    <template v-if="confirmingSetId === set.id">
                      <AppButton size="sm" variant="danger" @click="deleteSet(set)">Hapus</AppButton>
                      <AppButton size="sm" variant="ghost" @click="confirmingSetId = null">Batal</AppButton>
                    </template>
                    <template v-else>
                      <IconButton :label="`Ubah set ${set.set_number}`" @click="startEdit(set)">
                        <PhPencilSimple :size="22" />
                      </IconButton>
                      <IconButton :label="`Hapus set ${set.set_number}`" @click="confirmingSetId = set.id">
                        <PhTrash :size="22" />
                      </IconButton>
                    </template>
                  </span>
                </template>
              </li>
            </ol>
          </section>
        </div>

        <aside class="stack stack--tight">
          <section aria-labelledby="session-summary-title">
            <div class="section-head"><h2 id="session-summary-title">Ringkasan</h2></div>
            <dl class="facts">
              <div><dt>Durasi</dt><dd>{{ elapsedLabel }}</dd></div>
              <div><dt>Set</dt><dd>{{ workout.total_sets }}</dd></div>
              <div><dt>Total repetisi</dt><dd>{{ workout.total_reps }}</dd></div>
              <div><dt>Total beban</dt><dd>{{ formatKg(workout.total_volume_kg) }}</dd></div>
            </dl>
          </section>
          <div v-if="isInProgress" class="session-notes">
            <AppTextarea
              v-model="notes"
              label="Catatan sesi"
              :rows="3"
              placeholder="Catatan untuk sesi berikutnya"
            />
            <AppButton variant="secondary" size="sm" :disabled="workoutStore.saving" @click="saveNotes">
              Simpan catatan
            </AppButton>
          </div>
          <p v-else-if="workout.notes" class="note">{{ workout.notes }}</p>
        </aside>
      </div>

      <section v-if="workout.status === 'completed'" aria-labelledby="feedback-title">
        <div class="section-head"><h2 id="feedback-title">Masukan dan keamanan</h2></div>
        <div class="feedback-grid">
          <FeedbackForm :plan-id="workout.plan_id" :workout-id="workout.id" title="Masukan sesi" />
          <SafetyReportForm
            v-if="safetyExercises.length"
            :plan-id="workout.plan_id"
            :workout-id="workout.id"
            :exercises="safetyExercises"
          />
        </div>
      </section>
    </template>

    <ErrorState
      v-else
      title="Sesi tidak bisa dimuat"
      :message="workoutStore.error || 'Sesi ini tidak ditemukan.'"
      @retry="workoutStore.load(workoutId)"
    />

    <Sheet v-model:open="completeSheetOpen" title="Selesaikan sesi">
      <template v-if="workout">
        <dl class="facts">
          <div><dt>Set</dt><dd>{{ workout.total_sets }}</dd></div>
          <div><dt>Total repetisi</dt><dd>{{ workout.total_reps }}</dd></div>
          <div><dt>Total beban</dt><dd>{{ formatKg(workout.total_volume_kg) }}</dd></div>
          <div><dt>Durasi</dt><dd>{{ elapsedLabel }}</dd></div>
        </dl>
        <AppTextarea v-model="notes" label="Catatan sesi" :rows="3" />
      </template>
      <template #footer>
        <AppButton block size="lg" :loading="workoutStore.saving" @click="confirmComplete">Simpan sesi</AppButton>
        <AppButton variant="ghost" block @click="completeSheetOpen = false">Kembali</AppButton>
      </template>
    </Sheet>

    <Sheet
      v-model:open="substituteSheetOpen"
      title="Ganti latihan"
      description="Pilihan ini sesuai dengan fokus sesi dan cedera di profil Anda."
    >
      <div v-if="loadingCandidates" aria-busy="true"><Skeleton :lines="3" height="72px" /></div>
      <p v-else-if="!candidates.length" class="hint">Tidak ada pengganti yang aman untuk alat Anda.</p>
      <ul v-else class="candidates">
        <li v-for="candidate in candidates" :key="String(candidate.exercise_id)">
          <button type="button" @click="chooseSubstitute(String(candidate.exercise_id))">
            <ExerciseFigure :src="candidate.exercise_image" class="candidates__figure" />
            <span>
              <strong>{{ exerciseName(candidate.exercise_name) }}</strong>
              <span>{{ [bodyPartLabel(candidate.body_part), ...candidate.equipment.map(equipmentLabel)].join(', ') }}</span>
            </span>
          </button>
        </li>
      </ul>
    </Sheet>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  PhArrowLeft,
  PhCheck,
  PhMinus,
  PhPencilSimple,
  PhPlus,
  PhArrowsClockwise,
  PhTimer,
  PhTrash,
} from '@phosphor-icons/vue'
import AppButton from '../../components/ui-v2/AppButton.vue'
import AppTextarea from '../../components/ui-v2/AppTextarea.vue'
import ErrorState from '../../components/ui-v2/ErrorState.vue'
import ExerciseFigure from '../../components/plans/ExerciseFigure.vue'
import Chip from '../../components/ui-v2/Chip.vue'
import IconButton from '../../components/ui-v2/IconButton.vue'
import Sheet from '../../components/ui-v2/Sheet.vue'
import Skeleton from '../../components/ui-v2/Skeleton.vue'
import FeedbackForm from '../../components/feedback/FeedbackForm.vue'
import SafetyReportForm from '../../components/feedback/SafetyReportForm.vue'
import { dayTone } from '../../lib/dayTone'
import { bodyPartLabel, exerciseName, sessionTitle } from '../../lib/planOptions'
import { equipmentLabel } from '../../lib/profileOptions'
import { fitnessService } from '../../api/fitnessService'
import { useProfileStore } from '../../stores/profileStore'
import { useWorkoutStore } from '../../stores/workoutStore'
import type { Exercise } from '../../types'
import type { SafetyExercise } from '../../types/feedback'
import type { SetLog, SetUpdateInput, WorkoutExercise } from '../../types/workouts'

interface SetDraft {
  reps: number | null
  weight_kg: number | null
  rpe: number | null
  notes: string
}

const route = useRoute()
const workoutStore = useWorkoutStore()
const profileStore = useProfileStore()

const workoutId = computed(() => String(route.params.workoutId))
const workout = computed(() => workoutStore.workout)
const notes = ref('')
const now = ref(Date.now())
const drafts = reactive<Record<string, SetDraft>>({})
const activeExerciseId = ref<string | null>(null)
const editingSetId = ref<string | null>(null)
const editDraft = reactive<SetUpdateInput>({})
const confirmingSetId = ref<string | null>(null)
const notesVisible = ref(false)
const completeSheetOpen = ref(false)
const substituteSheetOpen = ref(false)
const substituteFor = ref<WorkoutExercise | null>(null)
const candidates = ref<Exercise[]>([])
const loadingCandidates = ref(false)
const restSeconds = ref(0)
const restTotal = ref(90)
const restRunning = ref(false)
let timer: ReturnType<typeof setInterval> | undefined
let restTimer: ReturnType<typeof setInterval> | undefined

const isInProgress = computed(() => workout.value?.status === 'in_progress')
const activeExercise = computed(() =>
  workout.value?.exercises.find((exercise) => exercise.id === activeExerciseId.value) ?? null,
)
const statusLabel = computed(() => {
  if (workout.value?.status === 'completed') return 'Selesai'
  if (workout.value?.status === 'abandoned') return 'Dihentikan'
  return 'Berjalan'
})

const elapsedLabel = computed(() => {
  if (!workout.value) return '-'
  if (workout.value.status === 'completed') {
    return formatDuration(workout.value.duration_seconds)
  }
  const seconds = Math.max(
    0,
    Math.round((now.value - new Date(workout.value.started_at).getTime()) / 1000),
  )
  return formatDuration(seconds)
})

const restLabel = computed(() => {
  const minutes = Math.floor(restSeconds.value / 60)
  const seconds = restSeconds.value % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
})

const restPercent = computed(() =>
  restTotal.value ? Math.max(0, Math.min(100, (restSeconds.value / restTotal.value) * 100)) : 0,
)

const safetyExercises = computed<SafetyExercise[]>(() =>
  (workout.value?.exercises ?? []).map((exercise) => ({
    id: exercise.id,
    label: exerciseName(exercise.exercise_name),
    exerciseId: exercise.exercise_id,
  })),
)

function formatDuration(seconds?: number | null): string {
  if (seconds == null) return '-'
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return `${minutes} mnt ${remainder} dtk`
}

function formatKg(value: number): string {
  return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(value)} kg`
}

function ensureDrafts() {
  for (const exercise of workout.value?.exercises ?? []) {
    draftFor(exercise.id)
  }
}

function draftFor(exerciseId: string): SetDraft {
  if (!drafts[exerciseId]) {
    const exercise = workout.value?.exercises.find((item) => item.id === exerciseId)
    const last = exercise?.sets.filter((set) => !set.deleted_at).at(-1)
    drafts[exerciseId] = {
      reps: last?.reps ?? 8,
      weight_kg: last?.weight_kg ?? 20,
      rpe: last?.rpe ?? 8,
      notes: '',
    }
  }
  return drafts[exerciseId] as SetDraft
}

function adjustDraft(field: 'reps' | 'weight_kg', delta: number, min = 0) {
  if (!activeExercise.value) return
  const draft = draftFor(activeExercise.value.id)
  const current = Number(draft[field] ?? 0)
  draft[field] = Math.max(min, Math.round((current + delta) * 2) / 2)
}

function toggleRpe(exerciseId: string, value: number) {
  const draft = draftFor(exerciseId)
  draft.rpe = draft.rpe === value ? null : value
}

const lastSet = computed(() => activeExercise.value?.sets.filter((set) => !set.deleted_at).at(-1))

function setLabel(set: SetLog): string {
  const reps = `${set.reps ?? 0} kali`
  return set.weight_kg ? `${reps} ${set.weight_kg.toLocaleString('id-ID')} kg` : reps
}

function nextSetNumber(exercise: WorkoutExercise): number {
  const numbers = exercise.sets
    .filter((set) => !set.deleted_at)
    .map((set) => set.set_number)
  return numbers.length ? Math.max(...numbers) + 1 : 1
}

function startRest(seconds = 90) {
  stopRest()
  restTotal.value = seconds
  restSeconds.value = seconds
  restRunning.value = true
  restTimer = setInterval(() => {
    if (restSeconds.value <= 1) {
      restSeconds.value = 0
      stopRest()
      return
    }
    restSeconds.value -= 1
  }, 1000)
}

function addRest(seconds: number) {
  restSeconds.value += seconds
  restTotal.value = Math.max(restTotal.value, restSeconds.value)
  if (!restRunning.value) {
    restRunning.value = true
    restTimer = setInterval(() => {
      if (restSeconds.value <= 1) {
        restSeconds.value = 0
        stopRest()
        return
      }
      restSeconds.value -= 1
    }, 1000)
  }
}

function stopRest() {
  restRunning.value = false
  if (restTimer) {
    clearInterval(restTimer)
    restTimer = undefined
  }
}

async function addSet(exercise: WorkoutExercise) {
  if (!workout.value) return
  const draft = draftFor(exercise.id)
  const ok = await workoutStore.addSet(workout.value.id, {
    workout_exercise_id: exercise.id,
    set_number: nextSetNumber(exercise),
    reps: draft.reps,
    weight_kg: draft.weight_kg,
    rpe: draft.rpe,
    notes: draft.notes || null,
    completed: true,
  })
  if (ok) {
    draft.notes = ''
    notesVisible.value = false
    startRest(90)
  }
}

function startEdit(set: SetLog) {
  editingSetId.value = set.id
  editDraft.reps = set.reps ?? null
  editDraft.weight_kg = set.weight_kg ?? null
  editDraft.rpe = set.rpe ?? null
  editDraft.notes = set.notes ?? ''
}

async function saveEdit(set: SetLog) {
  if (!workout.value) return
  const ok = await workoutStore.updateSet(workout.value.id, set, {
    reps: editDraft.reps,
    weight_kg: editDraft.weight_kg,
    rpe: editDraft.rpe,
    notes: editDraft.notes || null,
  })
  if (ok) editingSetId.value = null
}

async function deleteSet(set: SetLog) {
  if (!workout.value) return
  const ok = await workoutStore.deleteSet(workout.value.id, set)
  if (ok) confirmingSetId.value = null
}

async function saveNotes() {
  if (!workout.value) return
  await workoutStore.updateNotes(workout.value.id, notes.value || null)
}

/** A running session opens at the next exercise, a finished one at the first with sets. */
function openExercise() {
  const list = workout.value?.exercises ?? []
  const wanted = list.find((exercise) => Boolean(exercise.sets.length) !== isInProgress.value)
  activeExerciseId.value = (wanted ?? list[0])?.id ?? null
}

async function confirmComplete() {
  if (!workout.value) return
  const ok = await workoutStore.complete(workout.value.id, notes.value || null)
  if (ok) {
    openExercise()
    notes.value = workoutStore.workout?.notes ?? notes.value
    completeSheetOpen.value = false
    stopRest()
  }
}

async function syncNow() {
  await workoutStore.syncPending(workoutId.value)
  if (workout.value) await workoutStore.load(workout.value.id)
  ensureDrafts()
}

async function openSubstitute(exercise: WorkoutExercise) {
  if (!workout.value) return
  substituteFor.value = exercise
  substituteSheetOpen.value = true
  candidates.value = []
  loadingCandidates.value = true
  try {
    await profileStore.load()
    const response = await fitnessService.getDailyFocus({
      day_focus: workout.value.focus,
      injuries: profileStore.injuryTerms,
      preferred_equipment: profileStore.equipment,
      preferred_body_part: [],
    })
    const used = new Set(workout.value.exercises.map((item) => item.exercise_id))
    candidates.value = response.data.exercises.filter(
      (item) => String(item.exercise_id) !== exercise.exercise_id && !used.has(String(item.exercise_id)),
    )
  } catch {
    candidates.value = []
  } finally {
    loadingCandidates.value = false
  }
}

async function chooseSubstitute(replacementId: string) {
  if (!workout.value || !substituteFor.value) return
  const ok = await workoutStore.substitute(
    workout.value.id,
    substituteFor.value.id,
    replacementId,
  )
  if (ok) {
    substituteSheetOpen.value = false
    substituteFor.value = null
    candidates.value = []
    ensureDrafts()
  }
}

function handleOnline() {
  if (workoutStore.pendingCount) void syncNow()
}

onMounted(async () => {
  await workoutStore.load(workoutId.value)
  notes.value = workoutStore.workout?.notes ?? ''
  ensureDrafts()
  openExercise()
  workoutStore.refreshPending(workoutId.value)
  timer = setInterval(() => {
    now.value = Date.now()
  }, 1000)
  window.addEventListener('online', handleOnline)
  if (workoutStore.pendingCount) await syncNow()
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
  stopRest()
  window.removeEventListener('online', handleOnline)
})
</script>

<style scoped>
.stage {
  padding: 18px 28px 24px;
  border-radius: var(--radius-card);
  background: var(--tone);
  color: var(--on-tone);
  box-shadow: var(--shadow-mid);
}

.stage__bar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
}

.stage__bar > :last-child {
  justify-self: end;
}

.stage__bar h1 {
  margin: 0;
  font-family: var(--font-body);
  font-size: var(--text-body);
  font-weight: 600;
  letter-spacing: 0;
  line-height: 1.3;
  text-align: center;
}

.stage__back {
  display: inline-flex;
  min-width: var(--touch-target);
  min-height: var(--touch-target);
  align-items: center;
  justify-self: start;
  gap: 8px;
  color: inherit;
  font-weight: 600;
  text-decoration: none;
}

.stage__status {
  font-weight: 600;
}

.stage__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: 32px;
  padding: 8px 0 20px;
}

.stage__figure {
  height: 320px;
  order: 2;
}

.stage__copy h2 {
  margin: 0;
  font-size: clamp(2rem, 1.5rem + 2.2vw, 3.75rem);
  line-height: 0.95;
  overflow-wrap: anywhere;
}

.stage__copy p {
  margin: 12px 0 0;
  font-weight: 500;
}

.stage__swap {
  margin-top: 20px;
}

.stage__moves {
  display: flex;
  gap: 8px;
}

.stage__moves button {
  display: grid;
  min-width: 0;
  max-width: 72px;
  height: 48px;
  flex: 1 1 0;
  place-items: center;
  border: 2px solid currentColor;
  border-radius: var(--radius-control);
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: var(--text-body-lg);
  font-weight: 600;
}

.stage__moves button[aria-current] {
  border-color: var(--color-ink);
  background: var(--color-ink);
  color: var(--color-on-ink);
}

.pending {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
}

.log {
  display: grid;
  min-width: 0;
  gap: 28px;
}

.rest {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  overflow: hidden;
  padding: 14px 14px 18px 20px;
  border-radius: var(--radius-control);
  background: var(--color-raised);
  color: var(--color-ink);
  box-shadow: var(--shadow-mid);
}

.rest > svg {
  flex: 0 0 auto;
}

.rest strong {
  font-family: var(--font-display);
  font-size: 2.5rem;
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.rest :deep(.ui-btn) {
  white-space: nowrap;
}

.rest__copy {
  margin-right: auto;
}

.rest__track {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 5px;
}

.rest__track span {
  display: block;
  height: 100%;
  background: var(--color-signal);
  transform-origin: left;
  transition: transform 1s linear;
}

.editor {
  display: grid;
  gap: 24px;
}

.editor__title {
  margin: 0;
  font-size: var(--text-body-lg);
  font-weight: 600;
}

.steppers {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px 48px;
}

.stepper label {
  display: block;
  color: var(--color-muted);
  text-align: center;
}

.stepper > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.stepper input {
  width: 100%;
  min-width: 0;
  height: 84px;
  border: 0;
  border-radius: var(--radius-control);
  appearance: textfield;
  background: transparent;
  color: var(--color-ink);
  font-family: var(--font-display);
  font-size: 3.5rem;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  letter-spacing: var(--tracking-tight);
  line-height: 1;
  text-align: center;
}

.stepper input::-webkit-inner-spin-button,
.stepper input::-webkit-outer-spin-button {
  margin: 0;
  appearance: none;
}

.effort {
  display: grid;
  gap: 10px;
}

.effort > span,
.sets__count {
  color: var(--color-muted);
}

.effort__row {
  display: flex;
  gap: 8px;
}

.effort__row > * {
  flex: 1 1 0;
  justify-content: center;
  padding: 8px 4px;
}

.editor__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.editor__actions > :first-child {
  flex: 1 1 260px;
}

.sets__count {
  margin: 0;
}

.sets {
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}

.sets li {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px 0;
  border-top: 1px solid var(--color-line);
}

.sets__number {
  width: 28px;
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 700;
  line-height: 1;
}

.sets__copy {
  display: grid;
  min-width: 0;
  flex: 1 1 auto;
}

.sets__copy strong {
  font-size: var(--text-body-lg);
  font-weight: 600;
}

.sets__copy span {
  color: var(--color-muted);
  overflow-wrap: anywhere;
}

.sets__actions {
  display: flex;
}

.set-edit {
  display: grid;
  width: 100%;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.set-edit label {
  display: grid;
  gap: 4px;
  font-weight: 600;
}

.set-edit__notes,
.set-edit__actions {
  grid-column: 1 / -1;
}

.set-edit__actions,
.session-notes {
  display: flex;
  gap: 8px;
}

.session-notes {
  flex-direction: column;
  align-items: flex-start;
}

.stack--tight {
  gap: 28px;
}

.feedback-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  gap: 12px;
}

.candidates {
  margin: 0;
  padding: 0;
  list-style: none;
}

.candidates button {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 16px;
  padding: 8px 0;
  border: 0;
  background: transparent;
  color: var(--color-ink);
  cursor: pointer;
  text-align: left;
}

.candidates__figure {
  width: 84px;
  height: 84px;
  flex: 0 0 auto;
  padding: 6px;
  border-radius: var(--radius-control);
  background: var(--color-well);
}

.candidates button:hover .candidates__figure {
  background: var(--color-line);
}

.candidates button > span:last-child {
  display: grid;
  gap: 2px;
}

.candidates strong {
  font-weight: 600;
}

.candidates span span {
  color: var(--color-muted);
}

@media (max-width: 767px) {
  /* The stage runs to the edges of the phone. */
  .stage {
    margin: 0 calc(var(--gutter-mobile) * -1);
    padding: calc(10px + env(safe-area-inset-top, 0px)) 20px 20px;
    border-radius: 0;
  }

  .stage__back span {
    position: absolute;
    overflow: hidden;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
  }

  .stage__bar {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }

  .stage__body {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    padding: 4px 0 18px;
  }

  /* No room for it beside the buttons, and the time says enough. */
  .rest > svg {
    display: none;
  }

  .stage__figure {
    height: 136px;
    order: 0;
  }

  .stage__copy {
    position: relative;
    padding-right: 60px;
  }

  .stage__copy h2 {
    font-size: 2.25rem;
  }

  .stage__copy p {
    margin-top: 6px;
  }

  /* Icon only here. The label stays for screen readers. */
  .stage__swap {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 48px;
    height: 48px;
    margin: 0;
    padding: 0;
  }

  .stage__swap span {
    position: absolute;
    overflow: hidden;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
  }

  .workout {
    gap: 18px;
  }

  .log {
    gap: 18px;
  }

  .editor {
    gap: 16px;
  }

  .steppers {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }

  .stepper input {
    height: 64px;
    font-size: 3.25rem;
  }

  .rest__copy {
    font-size: 0;
  }

  .rest {
    gap: 6px;
  }
}
</style>
