<template>
  <div class="ui-v2-scope public-page">
    <header class="public-top">
      <RouterLink to="/" class="public-brand">JYMZ</RouterLink>
      <div class="public-top__actions">
        <RouterLink to="/auth/sign-in" class="text-link">Masuk</RouterLink>
      </div>
    </header>

    <main v-if="result" class="dashboard-main">
      <header class="dashboard-head">
        <h1>Program mingguan Anda</h1>
        <p>
          {{ result.days.length }} hari latihan untuk {{ splitLabel(result.split_type) }}. BMI Anda
          {{ result.bmi.toLocaleString('id-ID', { maximumFractionDigits: 1 }) }}, kategori {{ bmiLabel(result.bmi_category).toLowerCase() }}.
        </p>
        <p v-for="warning in result.warnings" :key="warning">{{ warningLabel(warning) }}</p>
      </header>

      <section class="blueprint" aria-label="Latihan per hari">
        <div class="day-tabs" role="tablist" aria-label="Pilih hari latihan">
          <button
            v-for="day in result.days"
            :id="`day-tab-${day.day}`"
            :key="day.day"
            type="button"
            role="tab"
            class="day-tab"
            :class="{ 'is-active': activeDayIndex === day.day }"
            :aria-selected="activeDayIndex === day.day"
            :aria-controls="`day-panel-${day.day}`"
            @click="activeDayIndex = day.day"
          >
            <span class="type-data">Hari {{ day.day }}</span>
            <strong>{{ focusLabel(day.day_focus) }}</strong>
          </button>
        </div>

        <div
          v-if="activeDayData"
          :id="`day-panel-${activeDayData.day}`"
          class="day-panel"
          role="tabpanel"
          :aria-labelledby="`day-tab-${activeDayData.day}`"
        >
          <div class="section-head">
            <h2>{{ focusLabel(activeDayData.day_focus) }}</h2>
            <span class="type-data">{{ activeDayData.exercises.length }} latihan</span>
          </div>

          <div class="exercise-table-wrap">
            <table class="exercise-table">
              <caption class="sr-only">
                Latihan untuk hari {{ activeDayData.day }}, fokus
                {{ focusLabel(activeDayData.day_focus) }}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Latihan</th>
                  <th scope="col">Bagian tubuh</th>
                  <th scope="col">Alat</th>
                  <th scope="col" class="exercise-table__preview">Gambar</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="exercise in activeDayData.exercises" :key="exercise.exercise_id">
                  <th scope="row">{{ exerciseName(exercise.exercise_name) }}</th>
                  <td>
                    {{ bodyPartLabel(exercise.body_part) }}
                  </td>
                  <td>
                    <span class="equipment-list">
                      {{ exercise.equipment.length ? exercise.equipment.map(equipmentLabel).join(', ') : 'Tanpa alat' }}
                    </span>
                  </td>
                  <td class="exercise-table__preview">
                    <img
                      v-if="exercise.exercise_image"
                      :src="exercise.exercise_image"
                      :alt="`Ilustrasi ${exerciseName(exercise.exercise_name)}`"
                      width="56"
                      height="56"
                      loading="lazy"
                      decoding="async"
                    />
                    <span v-else class="thumb-fallback" aria-hidden="true">
                      {{ exercise.exercise_name.slice(0, 2).toUpperCase() }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <div class="dashboard-actions">
        <AppButton variant="secondary" @click="recalibrate">Ubah isian</AppButton>
        <AppButton @click="saveToAccount">Simpan ke akun</AppButton>
      </div>

      <p class="disclaimer">
        Program ini bukan saran medis. Hentikan latihan yang terasa nyeri dan
        temui dokter jika nyerinya tidak hilang.
      </p>
    </main>

    <main v-else class="dashboard-empty">
      <h1>Belum ada program</h1>
      <p>Isi data latihan dulu untuk membuat program.</p>
      <AppButton @click="recalibrate">Isi data latihan</AppButton>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '../components/ui-v2/AppButton.vue'
import {
  bmiLabel,
  bodyPartLabel,
  exerciseName,
  focusLabel,
  splitLabel,
  warningLabel,
} from '../lib/planOptions'
import { equipmentLabel } from '../lib/profileOptions'
import { useFitnessStore } from '../stores/fitnessStore'

const router = useRouter()
const store = useFitnessStore()
const result = computed(() => store.recommendationResult)
const activeDayIndex = ref(1)


const activeDayData = computed(() => {
  if (!result.value) return null
  return result.value.days.find((day) => day.day === activeDayIndex.value) ?? null
})

watch(result, (next) => {
  const firstDay = next?.days[0]
  if (firstDay) activeDayIndex.value = firstDay.day
})

function recalibrate() {
  void router.push('/')
}

// The sign-up page sends people who are already signed in on to the app.
function saveToAccount() {
  void router.push({ name: 'sign-up', query: { redirectTo: '/app' } })
}

onMounted(() => {
  if (!result.value) return
  const firstDay = result.value.days[0]
  if (firstDay) activeDayIndex.value = firstDay.day
})
</script>

<style scoped>
.public-page {
  min-height: 100vh;
  background: var(--color-paper);
  color: var(--color-ink);
}

.public-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  max-width: var(--content-max);
  margin: 0 auto;
  padding: 20px var(--gutter-mobile);
  border-bottom: 1px solid var(--color-line);
}

.public-brand {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-target);
  color: var(--color-ink);
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  text-decoration: none;
}

.public-top__actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.public-top__actions .type-data {
  color: var(--color-muted);
  font-size: var(--text-label);
}

.text-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--touch-target);
  min-height: var(--touch-target);
  color: var(--color-signal-strong);
  font-size: var(--text-small);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 0.18em;
}

.dashboard-main {
  display: grid;
  gap: 40px;
  max-width: var(--content-max);
  margin: 0 auto;
  padding: 40px var(--gutter-mobile) 64px;
}

.dashboard-head h1 {
  margin: 0;
  font-size: var(--text-h1);
}

.dashboard-head p {
  max-width: 62ch;
  margin: 8px 0 0;
  color: var(--color-muted);
}

.blueprint {
  display: grid;
  gap: 16px;
  padding-top: 20px;
  border-top: 1px solid var(--color-line);
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.section-head h2,
.section-head h3 {
  margin: 0;
  font-size: var(--text-h2);
}

.section-head h3 {
  font-size: var(--text-h3);
}

.section-head .type-data {
  color: var(--color-muted);
  font-size: var(--text-label);
}

.day-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.day-tab {
  display: grid;
  min-width: 128px;
  min-height: 56px;
  gap: 2px;
  padding: 8px 12px;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-control);
  background: var(--color-surface-raised);
  color: var(--color-ink);
  cursor: pointer;
  font-family: var(--font-body);
  text-align: left;
  transition:
    border-color var(--motion-fast) var(--ease-exit),
    background-color var(--motion-fast) var(--ease-exit),
    transform var(--motion-fast) var(--ease-exit);
}

.day-tab:hover {
  border-color: #b9c0ae;
}

.day-tab .type-data {
  color: var(--color-muted);
  font-size: var(--text-label);
}

.day-tab strong {
  font-size: var(--text-small);
  font-weight: 600;
}

.day-tab.is-active {
  border-color: var(--color-ink);
  background: var(--color-ink);
  color: var(--color-paper);
}

.day-tab.is-active .type-data {
  color: #b9c0ae;
}

.day-panel {
  display: grid;
  gap: 12px;
  animation: panel-enter var(--motion-base) var(--ease-entrance);
}

@keyframes panel-enter {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.exercise-table-wrap {
  overflow-x: auto;
}

.exercise-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-small);
}

.exercise-table th,
.exercise-table td {
  padding: 10px 12px 10px 0;
  border-bottom: 1px solid var(--color-line);
  text-align: left;
  vertical-align: middle;
}

.exercise-table thead th {
  border-top: 1px solid var(--color-line);
  border-bottom: 1px solid var(--color-line);
  color: var(--color-muted);
  font-variant-numeric: tabular-nums;
  font-size: var(--text-label);
  font-weight: 600;
}

.exercise-table tbody th {
  font-weight: 600;
}

.equipment-list {
  color: var(--color-muted);
  font-size: var(--text-small);
}

.exercise-table__preview {
  width: 64px;
  text-align: right;
}

.exercise-table td.exercise-table__preview {
  padding-right: 0;
}

.exercise-table img,
.thumb-fallback {
  display: inline-grid;
  width: 56px;
  height: 56px;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  object-fit: cover;
}

.thumb-fallback {
  place-items: center;
  color: var(--color-muted);
  font-variant-numeric: tabular-nums;
  font-size: var(--text-label);
}

.dashboard-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
}

.disclaimer {
  margin: 0;
  color: var(--color-muted);
  font-size: var(--text-label);
  line-height: 1.55;
}

.dashboard-empty {
  display: grid;
  justify-items: start;
  gap: 14px;
  max-width: 640px;
  margin: 0 auto;
  padding: 72px var(--gutter-mobile);
}

.dashboard-empty h1 {
  margin: 0;
  font-size: var(--text-h1);
}

.dashboard-empty p {
  margin: 0;
  color: var(--color-muted);
  line-height: var(--leading-relaxed);
}

@media (min-width: 641px) {
  .public-top,
  .dashboard-main {
    padding-left: var(--gutter-desktop);
    padding-right: var(--gutter-desktop);
  }
}

@media (max-width: 620px) {
  .dashboard-main {
    gap: 32px;
  }

  .day-tab {
    flex: 1 1 96px;
    min-width: 0;
  }

  .exercise-table thead th:nth-child(3),
  .exercise-table tbody td:nth-child(3) {
    display: none;
  }

  .exercise-table th,
  .exercise-table td {
    padding-right: 8px;
  }

  .dashboard-actions :deep(.ui-btn) {
    flex: 1 1 auto;
  }
}
</style>
