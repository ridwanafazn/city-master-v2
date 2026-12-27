<template>
  <div class="page">
    <header class="page-head">
      <div>
        <RouterLink to="/app/plans" class="back-link">
          <PhArrowLeft :size="20" aria-hidden="true" />
          Program
        </RouterLink>
        <h1>Buat program</h1>
      </div>
    </header>

    <div v-if="planStore.error" class="note note--error" role="alert">
      <strong>{{ planStore.error }}</strong>
      <p v-if="planStore.errorCode === 'plan_invalid'">
        Latihan yang aman tidak cukup untuk pilihan ini. Tambah alat, kurangi
        prioritas, atau ubah jumlah hari.
      </p>
    </div>

    <div v-if="profileStore.loading" class="stack" aria-busy="true">
      <Skeleton width="42%" height="1.5rem" />
      <Skeleton :lines="3" height="0.75rem" />
    </div>

    <EmptyState
      v-else-if="!profileStore.profile"
      title="Profil belum lengkap"
      description="Isi tinggi, berat, tujuan, dan level latihan dulu."
    >
      <template #icon><PhUserCircle :size="40" /></template>
      <template #action>
        <AppButton @click="router.push('/app/onboarding')">
          Lengkapi profil
        </AppButton>
      </template>
    </EmptyState>

    <div v-else class="split">
      <div class="stack">
        <AppInput
          v-model="draft.title"
          label="Nama program"
          maxlength="120"
        />

        <DaysPicker v-model="draft.available_days" />

        <section aria-labelledby="body-title">
          <div class="section-head">
            <h2 id="body-title">Prioritas</h2>
            <span class="type-data">{{ draft.preferred_body_part.length }} dari 5</span>
          </div>
          <p class="hint">Boleh dikosongkan.</p>
          <div class="chip-grid">
            <Chip
              v-for="part in BODY_PART_OPTIONS"
              :key="part"
              :selected="draft.preferred_body_part.includes(part)"
              :disabled="!draft.preferred_body_part.includes(part) && draft.preferred_body_part.length >= 5"
              @toggle="toggleBodyPart(part)"
            >
              {{ bodyPartLabel(part) }}
            </Chip>
          </div>
        </section>

        <section aria-labelledby="equipment-title">
          <div class="section-head">
            <h2 id="equipment-title">Alat</h2>
            <div class="page-actions">
              <span class="type-data">{{ draft.preferred_equipment.length }} dari 10</span>
              <AppButton
                v-if="draft.preferred_equipment.length"
                variant="ghost"
                size="sm"
                @click="draft.preferred_equipment = []"
              >
                Kosongkan
              </AppButton>
            </div>
          </div>
          <p class="hint">
            Kosongkan jika semua alat tersedia.
          </p>
          <div class="chip-grid">
            <Chip
              v-for="item in EQUIPMENT_OPTIONS"
              :key="item"
              :selected="draft.preferred_equipment.includes(item)"
              :disabled="!draft.preferred_equipment.includes(item) && draft.preferred_equipment.length >= 10"
              @toggle="toggleEquipment(item)"
            >
              {{ equipmentLabel(item) }}
            </Chip>
          </div>
        </section>
      </div>

      <aside class="block create__summary">
        <h2>Ringkasan</h2>
        <dl class="facts">
          <div><dt>Profil</dt><dd>{{ profileStore.profile.height_cm }} cm, {{ profileStore.profile.weight_kg }} kg</dd></div>
          <div><dt>Tujuan</dt><dd>{{ goalLabel(profileStore.profile.goal) }}</dd></div>
          <div><dt>Level</dt><dd>{{ experienceLabel(profileStore.profile.experience) }}</dd></div>
          <div><dt>Hari</dt><dd>{{ draft.available_days }}</dd></div>
          <div><dt>Cedera</dt><dd>{{ injuryTerms.length ? injuryTerms.map(injuryLabel).join(', ') : 'Tidak ada' }}</dd></div>
        </dl>

        <p class="hint">Setiap latihan bisa diganti setelah program jadi.</p>

        <AppButton block size="lg" :loading="planStore.saving" @click="generate">
          {{ planStore.saving ? 'Membuat program' : 'Buat program' }}
        </AppButton>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { PhArrowLeft, PhUserCircle } from '@phosphor-icons/vue'
import AppButton from '../../components/ui-v2/AppButton.vue'
import AppInput from '../../components/ui-v2/AppInput.vue'
import DaysPicker from '../../components/plans/DaysPicker.vue'
import Chip from '../../components/ui-v2/Chip.vue'
import EmptyState from '../../components/ui-v2/EmptyState.vue'
import Skeleton from '../../components/ui-v2/Skeleton.vue'
import { BODY_PART_OPTIONS, bodyPartLabel } from '../../lib/planOptions'
import {
  EQUIPMENT_OPTIONS,
  equipmentLabel,
  EXPERIENCE_OPTIONS,
  GOAL_OPTIONS,
  injuryLabel,
} from '../../lib/profileOptions'
import { usePlanStore } from '../../stores/planStore'
import { useProfileStore } from '../../stores/profileStore'

const router = useRouter()
const planStore = usePlanStore()
const profileStore = useProfileStore()

const draft = reactive({
  title: 'Program saya',
  available_days: 3,
  preferred_body_part: [] as string[],
  preferred_equipment: [] as string[],
})
const idempotencyKey = ref(crypto.randomUUID())
const injuryTerms = ref<string[]>([])

function goalLabel(value: string): string {
  return GOAL_OPTIONS.find((option) => option.value === value)?.label ?? value
}

function experienceLabel(value: string): string {
  return EXPERIENCE_OPTIONS.find((option) => option.value === value)?.label ?? value
}

function toggleBodyPart(part: string) {
  const index = draft.preferred_body_part.indexOf(part)
  if (index >= 0) {
    draft.preferred_body_part.splice(index, 1)
    return
  }
  if (draft.preferred_body_part.length < 5) {
    draft.preferred_body_part.push(part)
  }
}

function toggleEquipment(item: string) {
  const index = draft.preferred_equipment.indexOf(item)
  if (index >= 0) {
    draft.preferred_equipment.splice(index, 1)
    return
  }
  if (draft.preferred_equipment.length < 10) {
    draft.preferred_equipment.push(item)
  }
}

function resetKey() {
  idempotencyKey.value = crypto.randomUUID()
}

watch(
  draft,
  () => {
    resetKey()
  },
  { deep: true },
)

async function generate() {
  if (!profileStore.profile) {
    planStore.error = 'Profil belum lengkap.'
    return
  }
  const plan = await planStore.create(
    {
      title: draft.title || undefined,
      recommendation: {
        gender: profileStore.profile.gender,
        height_cm: profileStore.profile.height_cm,
        weight_kg: profileStore.profile.weight_kg,
        injuries: injuryTerms.value,
        available_days: draft.available_days,
        preferred_body_part: [...draft.preferred_body_part],
        preferred_equipment: [...draft.preferred_equipment],
      },
    },
    idempotencyKey.value,
  )
  if (plan) {
    await router.push({ name: 'app-plan-detail', params: { planId: plan.id } })
  }
}

onMounted(async () => {
  await profileStore.load()
  injuryTerms.value = [...profileStore.injuryTerms]
  draft.preferred_equipment = [...profileStore.equipment].slice(0, 10)
  resetKey()
})
</script>

<style scoped>
.create__summary {
  position: sticky;
  top: 20px;
}

.create__summary .facts {
  margin-bottom: 16px;
}

.create__summary .hint {
  margin-bottom: 16px;
}

.hint + .chip-grid {
  margin-top: 14px;
}

@media (max-width: 960px) {
  .create__summary {
    position: static;
  }
}
</style>
