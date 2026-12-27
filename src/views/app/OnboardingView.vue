<template>
  <div class="page onboarding">
    <header class="page-head">
      <div>
        <h1>Siapkan profil</h1>
        <p>
          Program disusun dari data ini. Semuanya bisa diubah lagi nanti.
        </p>
      </div>
      <span class="muted">Langkah {{ step + 1 }} dari {{ steps.length }}</span>
    </header>

    <nav class="step-nav" aria-label="Langkah onboarding">
      <ol>
        <li
          v-for="(item, index) in steps"
          :key="item.key"
          :class="[dayTone(index + 1), { 'is-on': index <= step, 'is-active': index === step }]"
        >
          <button
            type="button"
            :aria-current="index === step ? 'step' : undefined"
            :disabled="index > step"
            @click="goToStep(index)"
          >
            <span class="step-nav__index">{{ index + 1 }}</span>
            <span>{{ item.label }}</span>
          </button>
        </li>
      </ol>
    </nav>

    <p v-if="localError" class="note note--error" role="alert">{{ localError }}</p>
    <p v-if="profileStore.error" class="note note--error" role="alert">
      {{ profileStore.error }}
    </p>

    <div v-if="profileStore.loading" class="stack" aria-busy="true">
      <Skeleton width="38%" height="1.5rem" />
      <Skeleton :lines="4" height="0.75rem" />
    </div>

    <template v-else>
      <section v-if="step === 0" class="step-panel" aria-labelledby="step-profile-title">
        <h2 id="step-profile-title">Profil</h2>
        <ProfileFields
          v-model:profile="draft.profile"
          v-model:display-name="draft.displayName"
        />
      </section>

      <section v-else-if="step === 1" class="step-panel" aria-labelledby="step-equipment-title">
        <h2 id="step-equipment-title">Alat</h2>
        <EquipmentPicker v-model="draft.equipment" />
      </section>

      <section v-else-if="step === 2" class="step-panel" aria-labelledby="step-injuries-title">
        <h2 id="step-injuries-title">Cedera</h2>
        <p class="hint">
          Pilih area yang cedera atau harus dihindari. Ini bukan diagnosis medis.
        </p>
        <InjuryPicker
          v-model="draft.injuries"
          :health-consent="Boolean(draft.consents.health_data_processing)"
        />
      </section>

      <section v-else-if="step === 3" class="step-panel" aria-labelledby="step-consent-title">
        <h2 id="step-consent-title">Izin data</h2>
        <p class="hint">
          Pilih data yang boleh dipakai JYMZ.
        </p>
        <ConsentPanel
          v-model="draft.consents"
          :policy-version="profileStore.policyVersion"
        />
        <p
          v-if="draft.injuries.length && !draft.consents.health_data_processing"
          class="note note--warn"
          role="status"
        >
          Anda mencatat cedera. Aktifkan izin data kesehatan untuk melanjutkan.
        </p>
      </section>

      <section v-else class="step-panel" aria-labelledby="step-review-title">
        <h2 id="step-review-title">Tinjau</h2>
        <p class="hint">
          Periksa sekali lagi sebelum disimpan.
        </p>
        <div class="review-grid">
          <section>
            <h3>Profil</h3>
            <dl class="facts">
              <div><dt>Nama</dt><dd>{{ draft.displayName || 'Belum diisi' }}</dd></div>
              <div><dt>Jenis kelamin</dt><dd>{{ genderLabel(draft.profile.gender) }}</dd></div>
              <div><dt>Tinggi dan berat</dt><dd>{{ draft.profile.height_cm }} cm, {{ draft.profile.weight_kg }} kg</dd></div>
              <div><dt>Tujuan</dt><dd>{{ goalLabel(draft.profile.goal) }}</dd></div>
              <div><dt>Level</dt><dd>{{ experienceLabel(draft.profile.experience) }}</dd></div>
              <div><dt>Durasi sesi</dt><dd>{{ draft.profile.session_minutes }} menit</dd></div>
              <div><dt>Zona waktu</dt><dd>{{ draft.profile.timezone }}</dd></div>
            </dl>
          </section>
          <section>
            <h3>Alat, cedera, dan izin</h3>
            <dl class="facts">
              <div><dt>Alat</dt><dd>{{ draft.equipment.length ? draft.equipment.map(equipmentLabel).join(', ') : 'Semua' }}</dd></div>
              <div><dt>Cedera</dt><dd>{{ draft.injuries.length ? draft.injuries.map(injuryLabel).join(', ') : 'Tidak ada' }}</dd></div>
              <div><dt>Data kesehatan</dt><dd>{{ draft.consents.health_data_processing ? 'Aktif' : 'Tidak aktif' }}</dd></div>
              <div><dt>Riset produk</dt><dd>{{ draft.consents.research_analytics ? 'Aktif' : 'Tidak aktif' }}</dd></div>
              <div><dt>Berbagi dengan trainer</dt><dd>{{ draft.consents.trainer_sharing ? 'Aktif' : 'Tidak aktif' }}</dd></div>
              <div><dt>Kabar produk</dt><dd>{{ draft.consents.marketing ? 'Aktif' : 'Tidak aktif' }}</dd></div>
            </dl>
          </section>
        </div>
      </section>

      <div class="step-actions">
        <AppButton
          variant="secondary"
          :disabled="step === 0 || profileStore.saving"
          @click="previous"
        >
          Kembali
        </AppButton>
        <AppButton
          v-if="step < steps.length - 1"
          :disabled="profileStore.saving"
          @click="next"
        >
          Lanjut
          <IconArrowRight :size="20" aria-hidden="true" />
        </AppButton>
        <AppButton
          v-else
          :disabled="profileStore.saving || !canSubmit"
          :loading="profileStore.saving"
          @click="submit"
        >
          Simpan profil
        </AppButton>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { IconArrowRight } from '../../lib/icons'
import { dayTone } from '../../lib/dayTone'
import AppButton from '../../components/ui-v2/AppButton.vue'
import Skeleton from '../../components/ui-v2/Skeleton.vue'
import ConsentPanel from '../../components/profile/ConsentPanel.vue'
import EquipmentPicker from '../../components/profile/EquipmentPicker.vue'
import InjuryPicker from '../../components/profile/InjuryPicker.vue'
import ProfileFields from '../../components/profile/ProfileFields.vue'
import {
  defaultProfileInput,
  equipmentLabel,
  EXPERIENCE_OPTIONS,
  GENDER_OPTIONS,
  GOAL_OPTIONS,
  injuryLabel,
} from '../../lib/profileOptions'
import { readGuestPlan } from '../../lib/guestPlan'
import { useAuthStore } from '../../stores/authStore'
import { useProfileStore } from '../../stores/profileStore'
import type { ProfileInput } from '../../types/profile'

const auth = useAuthStore()
const profileStore = useProfileStore()
const router = useRouter()

const steps = [
  { key: 'profile', label: 'Profil' },
  { key: 'equipment', label: 'Alat' },
  { key: 'injuries', label: 'Cedera' },
  { key: 'consent', label: 'Izin data' },
  { key: 'review', label: 'Tinjau' },
]

const step = ref(0)
const localError = ref<string | null>(null)
const draft = reactive({
  displayName: '',
  profile: defaultProfileInput() as ProfileInput,
  equipment: [] as string[],
  injuries: [] as string[],
  consents: {
    health_data_processing: false,
    research_analytics: false,
    trainer_sharing: false,
    marketing: false,
  } as Record<string, boolean>,
})

const canSubmit = computed(
  () =>
    draft.profile.height_cm > 0 &&
    draft.profile.weight_kg > 0 &&
    Boolean(draft.profile.timezone) &&
    (!draft.injuries.length || Boolean(draft.consents.health_data_processing)),
)

function genderLabel(value: string): string {
  return GENDER_OPTIONS.find((option) => option.value === value)?.label ?? value
}
function goalLabel(value: string): string {
  return GOAL_OPTIONS.find((option) => option.value === value)?.label ?? value
}
function experienceLabel(value: string): string {
  return EXPERIENCE_OPTIONS.find((option) => option.value === value)?.label ?? value
}

function goToStep(index: number) {
  if (index <= step.value) {
    step.value = index
    localError.value = null
  }
}

function previous() {
  if (step.value > 0) {
    step.value -= 1
    localError.value = null
  }
}

function next() {
  localError.value = null
  if (step.value === 0) {
    if (!draft.profile.height_cm || !draft.profile.weight_kg) {
      localError.value = 'Tinggi dan berat wajib diisi.'
      return
    }
    if (!draft.profile.timezone) {
      localError.value = 'Zona waktu wajib diisi, contoh Asia/Jakarta.'
      return
    }
  }
  if (step.value === 2 && draft.injuries.length && !draft.consents.health_data_processing) {
    localError.value =
      'Aktifkan izin data kesehatan sebelum menyimpan cedera.'
    step.value = 3
    return
  }
  step.value = Math.min(steps.length - 1, step.value + 1)
}

async function submit() {
  localError.value = null
  if (!canSubmit.value) {
    localError.value = 'Lengkapi profil dan izin yang diperlukan.'
    return
  }
  const ok = await profileStore.saveOnboarding({
    display_name: draft.displayName || undefined,
    profile: { ...draft.profile },
    equipment: [...draft.equipment],
    injuries: [...draft.injuries],
    consents: {
      health_data_processing: Boolean(draft.consents.health_data_processing),
      research_analytics: Boolean(draft.consents.research_analytics),
      trainer_sharing: Boolean(draft.consents.trainer_sharing),
      marketing: Boolean(draft.consents.marketing),
    },
  })
  if (ok) {
    await router.replace(
      readGuestPlan() ? '/app' : { name: 'app-account', query: { onboarding: 'done' } },
    )
  }
}

onMounted(async () => {
  await profileStore.load()
  if (profileStore.profile) {
    draft.profile = {
      gender: profileStore.profile.gender,
      height_cm: profileStore.profile.height_cm,
      weight_kg: profileStore.profile.weight_kg,
      goal: profileStore.profile.goal,
      experience: profileStore.profile.experience,
      session_minutes: profileStore.profile.session_minutes,
      timezone: profileStore.profile.timezone,
      locale: profileStore.profile.locale,
      unit_system: profileStore.profile.unit_system,
    }
  }
  draft.displayName = auth.me?.user.display_name || auth.user?.name || ''
  draft.equipment = [...profileStore.equipment]
  draft.injuries = [...profileStore.injuryTerms]
  draft.consents = {
    ...draft.consents,
    ...profileStore.activeConsents,
  }
})
</script>

<style scoped>
.onboarding {
  max-width: 980px;
}

.step-nav ol {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.step-nav button {
  display: flex;
  width: 100%;
  min-height: 64px;
  align-items: center;
  gap: 10px;
  padding: 0 18px;
  border: 0;
  border-radius: var(--radius-control);
  background: var(--color-well);
  color: var(--color-muted);
  cursor: pointer;
  font-weight: 600;
  white-space: nowrap;
}

.step-nav button:disabled {
  cursor: default;
}

.step-nav li.is-on button {
  background: var(--tone);
  color: var(--on-tone);
}

.step-nav__index {
  font-family: var(--font-display);
  font-size: 1.875rem;
  line-height: 1;
}

.step-panel {
  display: grid;
  gap: 18px;
}

.step-panel h2 {
  margin: 0;
  font-size: var(--text-h2);
}

.review-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 48px;
}

.review-grid h3 {
  margin: 0 0 8px;
  font-size: var(--text-h3);
}

.step-actions {
  display: flex;
  gap: 8px;
}

@media (max-width: 1023px) {
  .step-actions {
    position: sticky;
    bottom: calc(71px + env(safe-area-inset-bottom, 0px));
    z-index: 10;
    padding: 12px 0;
    background: var(--color-paper);
  }

  .step-actions > :last-child {
    flex: 1 1 auto;
  }
}

@media (max-width: 767px) {
  .step-nav button {
    min-height: 56px;
    justify-content: center;
    padding: 0;
  }

  .step-nav__index + span {
    position: absolute;
    overflow: hidden;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
  }

  .review-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
}
</style>
