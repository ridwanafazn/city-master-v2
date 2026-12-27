<template>
  <div class="ui-v2-scope public-page">
    <header class="public-top">
      <RouterLink to="/" class="public-brand">JYMZ</RouterLink>
      <div class="public-top__actions">
        <RouterLink to="/auth/sign-in" class="text-link">Masuk</RouterLink>
      </div>
    </header>

    <main class="config-main">
      <header class="config-head">
        <h1>Buat program latihan mingguan</h1>
        <p>
          Isi data tubuh, hari latihan, dan bagian yang cedera. Program langsung
          jadi dan Anda belum perlu membuat akun.
        </p>
      </header>

      <p v-if="localError" class="inline-error" role="alert">{{ localError }}</p>

      <form class="config-layout" novalidate @submit.prevent="startEngine">
        <div class="config-form">
          <section class="form-block" aria-labelledby="biometrics-title">
            <h2 id="biometrics-title">Data tubuh</h2>
            <div class="form-grid">
              <AppSelect
                v-model="store.userProfile.gender"
                label="Jenis kelamin"
                :options="GENDER_OPTIONS"
              />
              <AppInput
                v-model="heightModel"
                label="Tinggi dalam cm"
                type="number"
                min="100"
                max="250"
                step="0.5"
                required
                inputmode="decimal"
                :error="heightError"
              />
              <AppInput
                v-model="weightModel"
                label="Berat dalam kg"
                type="number"
                min="30"
                max="200"
                step="0.5"
                required
                inputmode="decimal"
                :error="weightError"
              />
            </div>

            <div class="days-row">
              <span class="field-title">Hari latihan per minggu</span>
              <SegmentedControl v-model="daysModel" label="Hari latihan per minggu" :options="dayOptions" />
            </div>
          </section>

          <section class="form-block" aria-labelledby="constraints-title">
            <h2 id="constraints-title">Bagian tubuh</h2>

            <div class="chip-section">
              <div class="chip-section__head">
                <h3>Cedera</h3>
              </div>
              <p class="form-hint">Latihan untuk bagian ini tidak akan dipilih.</p>
              <div class="chip-grid">
                <Chip
                  v-for="part in BODY_PART_OPTIONS"
                  :key="`injury-${part}`"
                  :selected="store.userProfile.injuries.includes(part)"
                  @toggle="toggle(store.userProfile.injuries, part)"
                >
                  {{ bodyPartLabel(part) }}
                </Chip>
              </div>
            </div>

            <div class="chip-section">
              <div class="chip-section__head">
                <h3>Prioritas</h3>
              </div>
              <p class="form-hint">Boleh dikosongkan.</p>
              <div class="chip-grid">
                <Chip
                  v-for="part in BODY_PART_OPTIONS"
                  :key="`focus-${part}`"
                  :selected="store.userProfile.preferred_body_part.includes(part)"
                  @toggle="toggle(store.userProfile.preferred_body_part, part)"
                >
                  {{ bodyPartLabel(part) }}
                </Chip>
              </div>
            </div>
          </section>

          <section class="form-block" aria-labelledby="equipment-title">
            <div class="chip-section__head">
              <h2 id="equipment-title">Alat</h2>
            </div>
            <p class="form-lede">
              Kosongkan jika semua alat tersedia.
            </p>
            <div class="chip-grid">
              <Chip
                v-for="item in EQUIPMENT_OPTIONS"
                :key="item"
                :selected="store.userProfile.preferred_equipment.includes(item)"
                @toggle="toggle(store.userProfile.preferred_equipment, item)"
              >
                {{ equipmentLabel(item) }}
              </Chip>
            </div>
          </section>
        </div>

        <aside class="config-rail">
          <div class="run-panel">
            <h2>Ringkasan</h2>
            <dl class="rail-list">
              <div><dt>BMI</dt><dd>{{ bmiText }}</dd></div>
              <div><dt>Hari</dt><dd>{{ store.userProfile.available_days }}</dd></div>
              <div><dt>Cedera</dt><dd>{{ listText(store.userProfile.injuries, 'Tidak ada') }}</dd></div>
              <div><dt>Prioritas</dt><dd>{{ listText(store.userProfile.preferred_body_part, 'Otomatis') }}</dd></div>
              <div><dt>Alat</dt><dd>{{ store.userProfile.preferred_equipment.length ? `${store.userProfile.preferred_equipment.length} dipilih` : 'Semua' }}</dd></div>
            </dl>
            <AppButton type="submit" block size="lg" :loading="store.isProcessing">
              Buat program
              <ArrowRight :size="18" aria-hidden="true" />
            </AppButton>
          </div>
        </aside>
      </form>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight } from '@lucide/vue'
import AppButton from '../components/ui-v2/AppButton.vue'
import AppInput from '../components/ui-v2/AppInput.vue'
import AppSelect from '../components/ui-v2/AppSelect.vue'
import Chip from '../components/ui-v2/Chip.vue'
import SegmentedControl from '../components/ui-v2/SegmentedControl.vue'
import { bmiLabel, BODY_PART_OPTIONS, bodyPartLabel } from '../lib/planOptions'
import { EQUIPMENT_OPTIONS, equipmentLabel, GENDER_OPTIONS } from '../lib/profileOptions'
import { useFitnessStore } from '../stores/fitnessStore'
import type { UiOption } from '../components/ui-v2'

const router = useRouter()
const store = useFitnessStore()
const localError = ref('')
const heightError = ref('')
const weightError = ref('')


const dayOptions: UiOption[] = [1, 2, 3, 4, 5].map((days) => ({
  value: String(days),
  label: `${days} hari`,
}))

const heightModel = computed({
  get: () => String(store.userProfile.height_cm),
  set: (value: string) => {
    store.userProfile.height_cm = Number(value)
  },
})
const weightModel = computed({
  get: () => String(store.userProfile.weight_kg),
  set: (value: string) => {
    store.userProfile.weight_kg = Number(value)
  },
})
const daysModel = computed({
  get: () => String(store.userProfile.available_days),
  set: (value: string) => {
    store.userProfile.available_days = Number(value)
  },
})

watch(
  () => store.userProfile.height_cm,
  (value) => {
    if (value >= 100 && value <= 250) heightError.value = ''
  },
)

watch(
  () => store.userProfile.weight_kg,
  (value) => {
    if (value >= 30 && value <= 200) weightError.value = ''
  },
)

const bmiText = computed(() => {
  const bmi = store.currentBmi
  const category =
    bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obesitas'
  return `${bmi.toLocaleString('id-ID', { maximumFractionDigits: 1 })}, ${bmiLabel(category)}`
})

function listText(parts: string[], empty: string): string {
  return parts.length ? parts.map(bodyPartLabel).join(', ') : empty
}

function toggle(array: string[], item: string) {
  const index = array.indexOf(item)
  if (index >= 0) array.splice(index, 1)
  else array.push(item)
}

function validate(): boolean {
  localError.value = ''
  heightError.value = ''
  weightError.value = ''
  if (!store.userProfile.height_cm || store.userProfile.height_cm < 100 || store.userProfile.height_cm > 250) {
    heightError.value = 'Isi tinggi antara 100 dan 250 cm.'
  }
  if (!store.userProfile.weight_kg || store.userProfile.weight_kg < 30 || store.userProfile.weight_kg > 200) {
    weightError.value = 'Isi berat antara 30 dan 200 kg.'
  }
  return !heightError.value && !weightError.value
}

function startEngine() {
  if (!validate() || store.isProcessing) return
  void router.push('/process')
  void store.generateWeeklySchedule()
}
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

.config-main {
  display: grid;
  gap: 32px;
  max-width: var(--content-max);
  margin: 0 auto;
  padding: 40px var(--gutter-mobile) 64px;
}

.config-head h1 {
  max-width: 18ch;
  margin: 0;
  font-size: var(--text-display);
  text-wrap: balance;
}

.config-head p {
  max-width: 58ch;
  margin: 12px 0 0;
  color: var(--color-muted);
  font-size: var(--text-body-lg);
}

.config-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(260px, 0.6fr);
  gap: 48px;
  align-items: start;
}

.config-form {
  display: grid;
  gap: 32px;
}

.form-block {
  display: grid;
  gap: 14px;
  padding-top: 18px;
  border-top: 1px solid var(--color-line);
}

.form-block h2 {
  margin: 0;
  font-size: var(--text-h2);
}

.form-lede {
  max-width: 62ch;
  margin: 0;
  color: var(--color-muted);
  font-size: var(--text-small);
  line-height: var(--leading-relaxed);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.days-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding-top: 8px;
}

.field-title {
  font-size: var(--text-small);
  font-weight: 600;
}

.form-hint {
  margin: 3px 0 0;
  color: var(--color-muted);
  font-size: var(--text-label);
  line-height: 1.45;
}

.chip-section {
  display: grid;
  gap: 8px;
  margin-top: 8px;
}

.chip-section__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.chip-section h3,
.chip-section__head h2 {
  margin: 0;
  font-size: var(--text-h3);
}

.chip-section__head span {
  color: var(--color-muted);
  font-size: var(--text-label);
}

.chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.config-rail {
  position: sticky;
  top: 24px;
}

.run-panel {
  display: grid;
  gap: 16px;
  padding: 20px;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-card);
  background: var(--color-surface-raised);
}

.run-panel h2 {
  margin: 0;
  font-size: var(--text-h3);
}

.rail-list {
  margin: 0;
}

.rail-list div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--color-line);
}

.rail-list dt {
  color: var(--color-muted);
  font-size: var(--text-label);
}

.rail-list dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
  font-size: var(--text-label);
  text-align: right;
}

.inline-error {
  margin: 0;
  padding: 10px 12px;
  border: 1px solid #f7d1cd;
  border-radius: var(--radius-control);
  background: var(--color-danger-bg);
  color: var(--color-danger);
  font-size: var(--text-small);
}

@media (min-width: 641px) {
  .public-top,
  .config-main {
    padding-left: var(--gutter-desktop);
    padding-right: var(--gutter-desktop);
  }
}

@media (max-width: 900px) {
  .config-layout {
    grid-template-columns: 1fr;
    gap: 32px;
  }

  .config-rail {
    position: static;
  }
}

@media (max-width: 620px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .days-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>
