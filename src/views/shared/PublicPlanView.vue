<template>
  <div class="ui-v2-scope public-page">
    <header class="public-top">
      <RouterLink to="/" class="brand">JYMZ</RouterLink>
      <RouterLink to="/" class="text-link">Buat program sendiri</RouterLink>
    </header>

    <main class="public-main page">
      <div v-if="loading" aria-busy="true"><Skeleton height="520px" /></div>

      <ErrorState
        v-else-if="error"
        title="Tautan tidak tersedia"
        :message="error"
        retry-label="Ke halaman depan"
        @retry="router.push('/')"
      />

      <template v-else-if="plan">
        <header class="page-head">
          <div>
            <h1>{{ plan.title }}</h1>
            <p>
              {{ plan.days.length }} hari latihan untuk {{ splitLabel(plan.split_type) }}. Tautan ini
              berlaku sampai {{ formatDate(plan.expires_at) }}.
            </p>
          </div>
        </header>

        <!-- plan.warnings can reveal the owner's injury, so it is not shown here. -->
        <WeekPlan v-model="activeDay" :days="plan.days" />

        <p class="hint">Program ini bukan saran medis. Hentikan latihan yang terasa nyeri.</p>
      </template>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ErrorState from '../../components/ui-v2/ErrorState.vue'
import Skeleton from '../../components/ui-v2/Skeleton.vue'
import WeekPlan from '../../components/plans/WeekPlan.vue'
import { plansService } from '../../api/plansService'
import { splitLabel } from '../../lib/planOptions'
import type { PublicPlan } from '../../types/plans'

const route = useRoute()
const router = useRouter()
const plan = ref<PublicPlan | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const activeDay = ref(1)

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

onMounted(async () => {
  try {
    plan.value = await plansService.getShared(String(route.params.token))
    activeDay.value = plan.value.days[0]?.day ?? 1
  } catch (err) {
    error.value =
      err instanceof Error
        ? err.message
        : 'Tautan tidak ditemukan atau sudah kedaluwarsa.'
  } finally {
    loading.value = false
  }
})
</script>
