<template>
  <div class="page">
    <header class="page-head">
      <h1>Program</h1>
      <div class="page-actions">
        <AppButton @click="router.push('/app/plans/new')">
          <PhPlus :size="18" aria-hidden="true" />
          Buat program
        </AppButton>
        <AppButton variant="secondary" :loading="planStore.loadingList" @click="refresh">
          Muat ulang
        </AppButton>
      </div>
    </header>

    <GuestPlanOffer />

    <ErrorState
      v-if="planStore.error && !planStore.plans.length"
      title="Program tidak bisa dimuat"
      :message="planStore.error"
      @retry="refresh"
    />
    <p v-else-if="planStore.error" class="note note--error" role="alert">{{ planStore.error }}</p>

    <div v-if="planStore.loadingList && !planStore.plans.length" class="plans" aria-busy="true">
      <Skeleton v-for="n in 3" :key="n" height="120px" />
    </div>

    <EmptyState
      v-else-if="!planStore.plans.length && !planStore.error"
      title="Belum ada program tersimpan"
      description="Program disusun dari profil, alat, dan cedera Anda."
    >
      <template #icon><PhCalendarDots :size="40" /></template>
      <template #action>
        <AppButton @click="router.push('/app/plans/new')">
          <PhPlus :size="18" aria-hidden="true" />
          Buat program
        </AppButton>
      </template>
    </EmptyState>

    <section v-else class="plans" aria-label="Program tersimpan">
      <RouterLink
        v-for="plan in planStore.plans"
        :key="plan.id"
        :to="`/app/plans/${plan.id}`"
        class="plan"
      >
        <div class="plan__copy">
          <h2>{{ plan.title }}</h2>
          <p>
            {{ capitalize(splitLabel(plan.split_type)) }}, diubah {{ formatDate(plan.updated_at) }}<template v-if="plan.status === 'archived'">, diarsipkan</template>
          </p>
        </div>
        <div class="plan__days">
          <span class="sr-only">{{ plan.day_count }} hari</span>
          <span v-for="day in plan.day_count" :key="day" :class="dayTone(day)" aria-hidden="true">{{ day }}</span>
        </div>
      </RouterLink>
    </section>

    <AppButton
      v-if="planStore.nextCursor"
      variant="secondary"
      class="more"
      :loading="planStore.loadingList"
      @click="loadMore"
    >
      Muat lagi
    </AppButton>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { PhCalendarDots, PhPlus } from '@phosphor-icons/vue'
import GuestPlanOffer from '../../components/plans/GuestPlanOffer.vue'
import AppButton from '../../components/ui-v2/AppButton.vue'
import EmptyState from '../../components/ui-v2/EmptyState.vue'
import ErrorState from '../../components/ui-v2/ErrorState.vue'
import Skeleton from '../../components/ui-v2/Skeleton.vue'
import { dayTone } from '../../lib/dayTone'
import { capitalize, splitLabel } from '../../lib/planOptions'
import { usePlanStore } from '../../stores/planStore'

const planStore = usePlanStore()
const router = useRouter()

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

function refresh() {
  void planStore.list(true)
}

function loadMore() {
  void planStore.list(false)
}

onMounted(() => {
  void planStore.list(true)
})
</script>

<style scoped>
.plans {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}

.plan {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px 40px;
  padding: 24px 28px;
  border-radius: var(--radius-card);
  background: var(--color-surface);
  color: var(--color-ink);
  text-decoration: none;
  transition: background-color var(--motion-fast) var(--ease-exit);
  box-shadow: var(--shadow-mid);
}

.plan:hover {
  background: var(--color-raised);
}

.plan__copy {
  min-width: 0;
}

.plan h2 {
  margin: 0;
  font-size: 2.5rem;
  overflow-wrap: anywhere;
}

.plan p {
  margin: 8px 0 0;
  color: var(--color-muted);
}

.plan__days {
  display: flex;
  gap: 6px;
}

.plan__days span:not(.sr-only) {
  display: grid;
  width: 64px;
  height: 80px;
  place-items: center;
  border-radius: var(--radius-control);
  background: var(--tone);
  color: var(--on-tone);
  font-family: var(--font-display);
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 1;
}

.more {
  justify-self: start;
}

@media (max-width: 767px) {
  .plan {
    flex-direction: column;
    align-items: stretch;
    padding: 20px;
  }

  .plan h2 {
    font-size: 2.125rem;
  }

  .plan__days span:not(.sr-only) {
    min-width: 0;
    flex: 1 1 0;
    height: 60px;
    border-radius: var(--radius-control);
  }
}
</style>
