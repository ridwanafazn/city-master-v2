<template>
  <section v-if="guest && ready" class="guest-offer" aria-labelledby="guest-offer-title">
    <div>
      <h2 id="guest-offer-title">Program sebelum daftar</h2>
      <p v-if="safe">
        Program {{ guest.result.days.length }} hari yang Anda buat tanpa akun belum tersimpan.
      </p>
      <p v-else>
        Profil Anda mencatat cedera yang belum ada saat program itu dibuat. Buat program baru
        supaya latihannya aman.
      </p>
      <p v-if="plans.error" class="guest-offer__error" role="alert">{{ plans.error }}</p>
    </div>
    <div class="guest-offer__actions">
      <AppButton v-if="safe" :loading="plans.saving" @click="save">Simpan program</AppButton>
      <AppButton v-else @click="createNew">Buat program baru</AppButton>
      <AppButton variant="ghost" :disabled="plans.saving" @click="dismiss">Buang</AppButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '../ui-v2/AppButton.vue'
import { clearGuestPlan, readGuestPlan } from '../../lib/guestPlan'
import { usePlanStore } from '../../stores/planStore'
import { useProfileStore } from '../../stores/profileStore'

const router = useRouter()
const plans = usePlanStore()
const profile = useProfileStore()
const guest = ref(readGuestPlan())
const ready = ref(false)

const safe = computed(() =>
  profile.injuryTerms.every((term) => guest.value?.request.injuries.includes(term)),
)

onMounted(async () => {
  if (!guest.value) return
  await profile.load()
  // Without a profile the injuries are unknown, so there is nothing safe to offer yet.
  ready.value = Boolean(profile.profile)
})

function dismiss() {
  clearGuestPlan()
  guest.value = null
}

function createNew() {
  dismiss()
  void router.push('/app/plans/new')
}

async function save() {
  if (!guest.value) return
  const { id, request, result } = guest.value
  const plan = await plans.importGuest(
    { recommendation: request, result, title: 'Program pertama' },
    id,
  )
  if (!plan) return
  dismiss()
  await router.push(`/app/plans/${plan.id}`)
}
</script>

<style scoped>
.guest-offer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 24px;
  padding: 16px 20px;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-card);
  background: var(--color-surface-raised);
}

.guest-offer h2 {
  margin: 0;
  font-size: var(--text-h3);
}

.guest-offer p {
  max-width: var(--measure);
  margin: 4px 0 0;
  color: var(--color-muted);
}

.guest-offer .guest-offer__error {
  color: var(--color-danger);
}

.guest-offer__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
