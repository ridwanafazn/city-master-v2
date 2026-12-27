<template>
  <RouterLink :to="`/app/workouts/${workout.id}`" class="session-row">
    <span class="session-row__day" :class="dayTone(workout.day_number)" aria-hidden="true">
      <template v-if="workout.day_number">{{ workout.day_number }}</template>
      <PhBarbell v-else :size="24" />
    </span>
    <span class="session-row__copy">
      <strong>{{ sessionTitle(workout.title) }}</strong>
      <span>{{ date }}, {{ workout.total_sets }} set, {{ weight }}</span>
    </span>
    <span v-if="workout.status === 'in_progress'" class="session-row__live">Lanjutkan</span>
    <PhCaretRight :size="20" aria-hidden="true" />
  </RouterLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { PhBarbell, PhCaretRight } from '@phosphor-icons/vue'
import { dayTone } from '../../lib/dayTone'
import { sessionTitle } from '../../lib/planOptions'
import type { WorkoutSummary } from '../../types/workouts'

const props = defineProps<{ workout: WorkoutSummary }>()

const date = computed(() =>
  new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }).format(
    new Date(props.workout.started_at),
  ),
)
const weight = computed(
  () =>
    `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(props.workout.total_volume_kg)} kg`,
)
</script>

<style scoped>
.session-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px 0;
  color: var(--color-ink);
  text-decoration: none;
}

.session-row__day {
  display: grid;
  width: 60px;
  height: 60px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 18px;
  background: var(--tone);
  color: var(--on-tone);
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 700;
  line-height: 1;
  transition: transform var(--motion-base) var(--ease-entrance);
}

.session-row:hover .session-row__day {
  transform: rotate(-6deg);
}

.session-row__copy {
  display: grid;
  min-width: 0;
  flex: 1 1 auto;
  line-height: 1.35;
}

.session-row__copy strong {
  font-size: var(--text-body-lg);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.session-row__copy > span {
  color: var(--color-muted);
  font-variant-numeric: tabular-nums;
}

.session-row__live {
  font-weight: 600;
}
</style>
