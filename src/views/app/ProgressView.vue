<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>Progres</h1>
        <p>Dihitung dari sesi yang sudah selesai.</p>
      </div>
      <SegmentedControl v-model="rangeModel" label="Rentang progres" :options="rangeOptions" />
    </header>

    <ErrorState
      v-if="progressStore.error && !progressStore.progress"
      title="Progres tidak bisa dimuat"
      :message="progressStore.error"
      @retry="reload"
    />
    <p v-else-if="progressStore.error" class="note note--error" role="alert">{{ progressStore.error }}</p>

    <div v-if="progressStore.loading && !progressStore.progress" aria-busy="true">
      <Skeleton height="440px" />
    </div>

    <template v-else-if="progressStore.progress">
      <section class="volume tone-2" aria-labelledby="volume-title">
        <div class="volume__head">
          <h2 id="volume-title">Beban per hari</h2>
          <p>{{ rangeLabel }}</p>
        </div>
        <VolumeChart :days="progressStore.progress.days" />
        <dl class="volume__totals" aria-label="Ringkasan progres">
          <div><dt>Total beban</dt><dd>{{ formatKg(progressStore.progress.totals.total_volume_kg) }}</dd></div>
          <div><dt>Sesi</dt><dd>{{ progressStore.progress.totals.workouts_completed }}</dd></div>
          <div><dt>Set</dt><dd>{{ progressStore.progress.totals.total_sets }}</dd></div>
          <div><dt>Repetisi</dt><dd>{{ progressStore.progress.totals.total_reps }}</dd></div>
          <div><dt>Durasi</dt><dd>{{ formatDuration(progressStore.progress.totals.duration_seconds) }}</dd></div>
        </dl>
      </section>

      <div class="split lower">
        <div class="stack">
          <section aria-labelledby="balance-title">
            <div class="section-head"><h2 id="balance-title">Beban per bagian tubuh</h2></div>
            <div v-if="bodyPartRows.length" class="balance">
              <div v-for="item in bodyPartRows" :key="item.part">
                <p><strong>{{ bodyPartLabel(item.part) }}</strong><span>{{ formatKg(item.value) }}</span></p>
                <span class="balance__bar" :style="{ width: barPercent(item.value, maxBodyPart) }" aria-hidden="true" />
              </div>
            </div>
            <p v-else class="hint">Belum ada data di rentang ini.</p>
          </section>

          <section aria-labelledby="pr-title">
            <div class="section-head"><h2 id="pr-title">Rekor pribadi</h2></div>
            <ul v-if="progressStore.personalRecords.length" class="records">
              <li
                v-for="record in progressStore.personalRecords.slice(0, 6)"
                :key="`${record.exercise_id}-${record.record_type}`"
              >
                <strong>{{ formatRecordValue(record) }}</strong>
                <span>{{ exerciseName(record.exercise_name) }}</span>
                <span class="muted">{{ recordLabel(record.record_type) }}</span>
              </li>
            </ul>
            <p v-else class="hint">Rekor muncul setelah Anda mencatat set.</p>
          </section>
        </div>

        <div class="stack">
          <section aria-labelledby="week-title">
            <div class="section-head">
              <h2 id="week-title">Minggu ini</h2>
              <span v-if="weekRangeLabel">sejak {{ weekRangeLabel }}</span>
            </div>
            <dl v-if="progressStore.currentWeek" class="facts">
              <div><dt>Sesi</dt><dd>{{ progressStore.currentWeek.workouts_completed }}</dd></div>
              <div><dt>Set</dt><dd>{{ progressStore.currentWeek.total_sets }}</dd></div>
              <div><dt>Total beban</dt><dd>{{ formatKg(progressStore.currentWeek.total_volume_kg) }}</dd></div>
              <div><dt>Durasi</dt><dd>{{ formatDuration(progressStore.currentWeek.duration_seconds) }}</dd></div>
              <div><dt>Latihan beruntun</dt><dd>{{ progressStore.streakDays }} hari</dd></div>
            </dl>
            <p v-else class="hint">Belum ada sesi minggu ini.</p>
          </section>

          <section aria-labelledby="recent-title">
            <div class="section-head">
              <h2 id="recent-title">Sesi terakhir</h2>
              <RouterLink to="/app/workouts" class="text-link">Semua sesi</RouterLink>
            </div>
            <SessionRow
              v-for="workout in progressStore.history.slice(0, 5)"
              :key="workout.id"
              :workout="workout"
            />
            <p v-if="!progressStore.history.length" class="hint">Belum ada sesi selesai.</p>
          </section>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import ErrorState from '../../components/ui-v2/ErrorState.vue'
import SegmentedControl from '../../components/ui-v2/SegmentedControl.vue'
import Skeleton from '../../components/ui-v2/Skeleton.vue'
import SessionRow from '../../components/progress/SessionRow.vue'
import VolumeChart from '../../components/progress/VolumeChart.vue'
import { bodyPartLabel, exerciseName } from '../../lib/planOptions'
import { browserTimezone } from '../../lib/profileOptions'
import { useProfileStore } from '../../stores/profileStore'
import { useProgressStore } from '../../stores/progressStore'
import type { UiOption } from '../../components/ui-v2'
import type { PersonalRecord } from '../../types/progress'

const progressStore = useProgressStore()
const profileStore = useProfileStore()

const rangeOptions = computed<UiOption[]>(() =>
  [7, 30, 90].map((days) => ({
    value: String(days),
    label: `${days} hari`,
    disabled: progressStore.loading,
  })),
)

const rangeModel = computed({
  get: () => String(progressStore.rangeDays),
  set: (value: string) => {
    const days = Number(value)
    if (days !== progressStore.rangeDays) void loadRange(days)
  },
})

const rangeLabel = computed(() => `${progressStore.rangeDays} hari terakhir`)

const bodyPartRows = computed(() =>
  Object.entries(progressStore.bodyPartBalance)
    .map(([part, value]) => ({ part, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value),
)
const maxBodyPart = computed(() =>
  bodyPartRows.value.length ? Math.max(...bodyPartRows.value.map((item) => item.value)) : 1,
)

const weekRangeLabel = computed(() => {
  const start = progressStore.currentWeek?.week_start
  if (!start) return ''
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(`${start}T00:00:00`))
})

function barPercent(value: number, max: number): string {
  return `${Math.max(2, (value / max) * 100)}%`
}

function formatKg(value: number): string {
  return `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(value)} kg`
}

function formatDuration(seconds?: number | null): string {
  if (!seconds) return '0 menit'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} menit`
  return `${Math.floor(minutes / 60)} jam ${minutes % 60} menit`
}

function recordLabel(type: string): string {
  if (type === 'max_weight') return 'Beban terberat'
  if (type === 'max_reps') return 'Repetisi terbanyak'
  if (type === 'max_volume') return 'Total beban tertinggi'
  return type
}

function formatRecordValue(record: PersonalRecord): string {
  if (record.record_type === 'max_reps') return `${record.value} repetisi`
  if (record.record_type === 'max_weight' || record.record_type === 'max_volume') {
    return formatKg(record.value)
  }
  return String(record.value)
}

async function loadRange(days: number) {
  await profileStore.load()
  await progressStore.load(profileStore.profile?.timezone ?? browserTimezone(), days)
}

async function reload() {
  await loadRange(progressStore.rangeDays)
}

onMounted(async () => {
  await loadRange(30)
})
</script>

<style scoped>
.volume {
  padding: 30px 34px;
  border-radius: var(--radius-card);
  background: var(--tone);
  color: var(--on-tone);
  box-shadow: var(--shadow-mid);
}

.volume__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 20px;
  margin-bottom: 20px;
}

.volume__head h2 {
  margin: 0;
  font-size: var(--text-h1);
}

.volume__head p {
  margin: 0;
  font-weight: 500;
}

.volume__totals {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 44px;
  margin: 24px 0 0;
}

.volume__totals dd {
  margin: 0;
  font-size: var(--text-h3);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 1.25;
}

.lower {
  margin-top: 20px;
}

.balance {
  display: grid;
  gap: 16px;
}

.balance p {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin: 0 0 6px;
  font-variant-numeric: tabular-nums;
}

.balance strong {
  font-weight: 600;
}

.balance__bar {
  display: block;
  height: 20px;
  border-radius: var(--radius-control);
  background: var(--color-data);
}

.records {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 28px 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.records li {
  display: grid;
  align-content: start;
  line-height: 1.35;
}

.records strong {
  margin-bottom: 6px;
  font-family: var(--font-display);
  font-size: 2.25rem;
  letter-spacing: var(--tracking-tight);
  line-height: 1;
}

@media (max-width: 767px) {
  .volume {
    padding: 22px 20px;
  }

  .volume__totals {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px 20px;
  }

  .records {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .records strong {
    font-size: 1.875rem;
  }
}
</style>
