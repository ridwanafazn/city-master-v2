<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>Profil latihan</h1>
        <p>
          Program berikutnya disusun dari data ini.
        </p>
      </div>
      <div class="page-actions">
        <AppButton variant="secondary" @click="router.push('/app/account')">
          Akun
        </AppButton>
      </div>
    </header>

    <p v-if="notice" class="note note--ok" role="status">{{ notice }}</p>
    <p v-if="localError || profileStore.error" class="note note--error" role="alert">
      {{ localError || profileStore.error }}
    </p>

    <div v-if="profileStore.loading" class="stack" aria-busy="true">
      <Skeleton width="42%" height="1.5rem" />
      <Skeleton :lines="4" height="0.75rem" />
    </div>

    <div v-else class="split">
      <div class="stack">
        <section aria-labelledby="profile-identity-title">
          <div class="section-head">
            <h2 id="profile-identity-title">Data tubuh dan tujuan</h2>
          </div>
          <ProfileFields v-model:profile="draftProfile" :show-display-name="false" />
          <div class="section-actions">
            <AppButton :loading="profileStore.saving" @click="saveProfile">Simpan profil</AppButton>
          </div>
        </section>

        <section aria-labelledby="profile-equipment-title">
          <div class="section-head">
            <h2 id="profile-equipment-title">Alat</h2>
            <span class="type-data">{{ draftEquipment.length }} dipilih</span>
          </div>
          <EquipmentPicker v-model="draftEquipment" />
          <div class="section-actions">
            <AppButton :loading="profileStore.saving" @click="saveEquipment">Simpan alat</AppButton>
          </div>
        </section>

        <section aria-labelledby="profile-injuries-title">
          <div class="section-head">
            <h2 id="profile-injuries-title">Cedera</h2>
            <span class="type-data">{{ draftInjuries.length }} dipilih</span>
          </div>
          <InjuryPicker
            v-model="draftInjuries"
            :health-consent="Boolean(consentDraft.health_data_processing)"
          />
          <p
            v-if="!consentDraft.health_data_processing && draftInjuries.length"
            class="note note--warn"
            role="status"
          >
            Simpan izin data kesehatan lebih dulu.
          </p>
          <div class="section-actions">
            <AppButton
              :loading="profileStore.saving"
              :disabled="!consentDraft.health_data_processing && draftInjuries.length > 0"
              @click="saveInjuries"
            >
              Simpan cedera
            </AppButton>
          </div>
        </section>

        <section aria-labelledby="profile-consent-title">
          <div class="section-head">
            <h2 id="profile-consent-title">Izin data</h2>
          </div>
          <ConsentPanel v-model="consentDraft" :policy-version="profileStore.policyVersion" />
          <p v-if="revokingHealthWithInjuries" class="note note--warn" role="status">
            Mencabut izin data kesehatan akan menghapus cedera yang tersimpan.
          </p>
          <div class="section-actions">
            <AppButton
              :loading="profileStore.saving"
              :disabled="!consentChanged"
              @click="saveConsents"
            >
              Simpan izin
            </AppButton>
          </div>
        </section>
      </div>

      <aside>
        <section class="block" aria-labelledby="profile-export-title">
          <h2 id="profile-export-title">Download data</h2>
          <p class="hint">
            Salinan profil, program, dan catatan latihan Anda dalam format JSON.
          </p>
          <AppButton variant="secondary" :loading="profileStore.saving" @click="exportData">
            Download data
          </AppButton>
        </section>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '../../components/ui-v2/AppButton.vue'
import Skeleton from '../../components/ui-v2/Skeleton.vue'
import ConsentPanel from '../../components/profile/ConsentPanel.vue'
import EquipmentPicker from '../../components/profile/EquipmentPicker.vue'
import InjuryPicker from '../../components/profile/InjuryPicker.vue'
import ProfileFields from '../../components/profile/ProfileFields.vue'
import { defaultProfileInput } from '../../lib/profileOptions'
import { useAuthStore } from '../../stores/authStore'
import { useProfileStore } from '../../stores/profileStore'
import type { ConsentKind, ProfileInput } from '../../types/profile'

const auth = useAuthStore()
const profileStore = useProfileStore()
const router = useRouter()

const draftProfile = ref<ProfileInput>(defaultProfileInput())
const draftEquipment = ref<string[]>([])
const draftInjuries = ref<string[]>([])
const consentDraft = ref<Record<string, boolean>>({
  health_data_processing: false,
  research_analytics: false,
  trainer_sharing: false,
  marketing: false,
})
const localError = ref<string | null>(null)
const notice = ref<string | null>(null)

const consentChanged = computed(() =>
  Object.keys(consentDraft.value).some(
    (kind) => Boolean(consentDraft.value[kind]) !== Boolean(profileStore.activeConsents[kind]),
  ),
)
const revokingHealthWithInjuries = computed(
  () =>
    Boolean(profileStore.activeConsents.health_data_processing) &&
    !consentDraft.value.health_data_processing &&
    draftInjuries.value.length > 0,
)
const activeConsentCount = computed(
  () => Object.values(profileStore.activeConsents).filter(Boolean).length,
)

function hydrate() {
  draftProfile.value = profileStore.profile
    ? {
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
    : defaultProfileInput()
  draftEquipment.value = [...profileStore.equipment]
  draftInjuries.value = [...profileStore.injuryTerms]
  consentDraft.value = {
    ...consentDraft.value,
    ...profileStore.activeConsents,
  }
}

async function saveProfile() {
  localError.value = null
  notice.value = null
  const ok = await profileStore.saveProfile({ ...draftProfile.value })
  if (ok) notice.value = 'Profil tersimpan.'
}

async function saveEquipment() {
  localError.value = null
  notice.value = null
  const ok = await profileStore.saveEquipment([...draftEquipment.value])
  if (ok) notice.value = 'Alat tersimpan.'
}

async function saveInjuries() {
  localError.value = null
  notice.value = null
  const ok = await profileStore.saveInjuries([...draftInjuries.value])
  if (ok) {
    notice.value = 'Cedera tersimpan.'
    draftInjuries.value = [...profileStore.injuryTerms]
  }
}

async function saveConsents() {
  localError.value = null
  notice.value = null
  const changes = Object.entries(consentDraft.value).filter(
    ([kind, granted]) =>
      Boolean(granted) !== Boolean(profileStore.activeConsents[kind]),
  )
  if (!changes.length) {
    notice.value = 'Tidak ada perubahan izin.'
    return
  }
  for (const [kind, granted] of changes) {
    const ok = await profileStore.updateConsent(kind as ConsentKind, Boolean(granted))
    if (!ok) return
  }
  hydrate()
  notice.value = 'Izin diperbarui.'
}

async function exportData() {
  localError.value = null
  notice.value = null
  const ok = await profileStore.exportData()
  if (ok) notice.value = 'Data sudah didownload.'
}

onMounted(async () => {
  await profileStore.load()
  hydrate()
})
</script>

<style scoped>
.section-actions {
  margin-top: 20px;
}

.block .hint,
.note {
  margin: 0 0 16px;
}

section > .note {
  margin-top: 14px;
}

.block .ui-btn {
  background: var(--color-paper);
}
</style>
