<template>
  <div class="ui-v2-scope public-page">
    <header class="public-top">
      <RouterLink to="/" class="brand">JYMZ</RouterLink>
      <RouterLink to="/auth/sign-in" class="text-link">Masuk</RouterLink>
    </header>

    <main class="public-main">
      <header class="opening tone-1">
        <div>
          <h1>Buat program latihan mingguan</h1>
          <p>
            Isi data tubuh, hari latihan, dan bagian yang cedera. Program langsung
            jadi dan Anda belum perlu membuat akun.
          </p>
        </div>
        <ExerciseFigure eager :fallback="false" :src="OPENING_FIGURE" class="opening__figure" />
      </header>

      <p v-if="localError" class="note note--error" role="alert">{{ localError }}</p>

      <form class="split config" novalidate @submit.prevent="startEngine">
        <div class="stack">
          <DaysPicker v-model="store.userProfile.available_days" />

          <section aria-labelledby="biometrics-title">
            <div class="section-head"><h2 id="biometrics-title">Data tubuh</h2></div>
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
          </section>

          <section aria-labelledby="injury-title">
            <div class="section-head"><h2 id="injury-title">Cedera</h2></div>
            <p class="hint">Latihan untuk bagian ini tidak akan dipilih.</p>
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
          </section>

          <section aria-labelledby="focus-title">
            <div class="section-head"><h2 id="focus-title">Prioritas</h2></div>
            <p class="hint">Boleh dikosongkan.</p>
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
          </section>

          <section aria-labelledby="equipment-title">
            <div class="section-head"><h2 id="equipment-title">Alat</h2></div>
            <p class="hint">Kosongkan jika semua alat tersedia.</p>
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

        <aside class="block config__summary">
          <h2>Ringkasan</h2>
          <dl class="facts">
            <div><dt>BMI</dt><dd>{{ bmiText }}</dd></div>
            <div><dt>Hari</dt><dd>{{ store.userProfile.available_days }}</dd></div>
            <div><dt>Cedera</dt><dd>{{ listText(store.userProfile.injuries, 'Tidak ada') }}</dd></div>
            <div><dt>Prioritas</dt><dd>{{ listText(store.userProfile.preferred_body_part, 'Otomatis') }}</dd></div>
            <div><dt>Alat</dt><dd>{{ store.userProfile.preferred_equipment.length ? `${store.userProfile.preferred_equipment.length} dipilih` : 'Semua' }}</dd></div>
          </dl>
          <AppButton type="submit" block size="lg" :loading="store.isProcessing">
            Buat program
            <PhArrowRight :size="20" aria-hidden="true" />
          </AppButton>
        </aside>
      </form>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { PhArrowRight } from '@phosphor-icons/vue'
import AppButton from '../components/ui-v2/AppButton.vue'
import AppInput from '../components/ui-v2/AppInput.vue'
import AppSelect from '../components/ui-v2/AppSelect.vue'
import Chip from '../components/ui-v2/Chip.vue'
import DaysPicker from '../components/plans/DaysPicker.vue'
import ExerciseFigure from '../components/plans/ExerciseFigure.vue'
import { OPENING_FIGURE } from '../lib/figures'
import { bmiLabel, BODY_PART_OPTIONS, bodyPartLabel } from '../lib/planOptions'
import { EQUIPMENT_OPTIONS, equipmentLabel, GENDER_OPTIONS } from '../lib/profileOptions'
import { useFitnessStore } from '../stores/fitnessStore'

const router = useRouter()
const store = useFitnessStore()
const localError = ref('')
const heightError = ref('')
const weightError = ref('')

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
.opening {
  position: relative;
  overflow: hidden;
  min-height: 400px;
  padding: 40px 44px;
  border-radius: var(--radius-card);
  background: var(--tone);
  color: var(--on-tone);
  box-shadow: var(--shadow-mid);
}

.opening > div {
  max-width: 62%;
}

.opening h1 {
  max-width: 11ch;
  margin: 0;
  font-size: var(--text-display);
  line-height: 0.92;
}

.opening p {
  max-width: 44ch;
  margin: 24px 0 0;
  font-size: var(--text-body-lg);
}

.opening__figure {
  position: absolute;
  right: 40px;
  bottom: 24px;
  width: 38%;
  height: calc(100% - 48px);
}

.config {
  margin-top: 40px;
}

.config__summary {
  position: sticky;
  top: 20px;
}

.config__summary .facts {
  margin-bottom: 20px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.hint + .chip-grid {
  margin-top: 14px;
}

@media (max-width: 960px) {
  .config__summary {
    position: static;
  }
}

@media (max-width: 767px) {
  .opening {
    min-height: 0;
    padding: 24px 22px 22px;
  }

  .opening > div {
    max-width: 100%;
  }

  .opening p {
    margin-top: 14px;
    font-size: var(--text-body);
  }

  .opening__figure {
    position: static;
    width: 100%;
    height: 190px;
    margin-top: 12px;
  }

  .config {
    margin-top: 32px;
  }

  .form-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
