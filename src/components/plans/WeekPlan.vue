<template>
  <section class="week-plan" aria-label="Latihan per hari">
    <div v-if="days.length > 1" class="week-plan__tabs" role="tablist" aria-label="Hari latihan">
      <button
        v-for="(item, index) in days"
        :id="`${uid}-tab-${item.day}`"
        :key="item.day"
        ref="tabs"
        type="button"
        role="tab"
        class="week-plan__tab"
        :class="[dayTone(item.day), { 'is-active': item.day === active?.day }]"
        :aria-selected="item.day === active?.day"
        :aria-controls="`${uid}-panel`"
        :tabindex="item.day === active?.day ? 0 : -1"
        @click="day = item.day"
        @keydown.right.prevent="move(index + 1)"
        @keydown.left.prevent="move(index - 1)"
      >
        <span>Hari {{ item.day }}</span>
        <strong>{{ focusLabel(item.day_focus) }}</strong>
      </button>
    </div>

    <div
      v-if="active"
      :id="`${uid}-panel`"
      class="week-plan__panel"
      :class="dayTone(active.day)"
      :role="days.length > 1 ? 'tabpanel' : undefined"
      :aria-labelledby="days.length > 1 ? `${uid}-tab-${active.day}` : undefined"
    >
      <header class="week-plan__head">
        <div>
          <h2>{{ focusLabel(active.day_focus) }}</h2>
          <p>{{ active.exercises.length }} latihan</p>
        </div>
        <div v-if="$slots.actions" class="week-plan__actions"><slot name="actions" /></div>
      </header>

      <ul class="week-plan__list" :style="{ '--columns': Math.min(active.exercises.length, 5) }">
        <li v-for="exercise in active.exercises" :key="exercise.exercise_id">
          <ExerciseFigure :src="exercise.exercise_image" class="week-plan__figure" />
          <h3>{{ exerciseName(exercise.exercise_name) }}</h3>
          <p>{{ details(exercise) }}</p>
          <div v-if="$slots.exercise" class="week-plan__tools">
            <slot name="exercise" :exercise="exercise" />
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts" generic="E extends WeekExercise">
import { computed, nextTick, ref, useId } from 'vue'
import ExerciseFigure from './ExerciseFigure.vue'
import { dayTone } from '../../lib/dayTone'
import { bodyPartLabel, exerciseName, focusLabel } from '../../lib/planOptions'
import { equipmentLabel } from '../../lib/profileOptions'

export interface WeekExercise {
  exercise_id: string | number
  exercise_name: string
  body_part: string
  equipment: string[]
  exercise_image?: string | null
}

const props = defineProps<{ days: { day: number; day_focus: string; exercises: E[] }[] }>()
const day = defineModel<number>({ required: true })

const uid = useId()
const tabs = ref<HTMLButtonElement[]>([])
const active = computed(() => props.days.find((item) => item.day === day.value) ?? props.days[0])

function details(exercise: WeekExercise): string {
  const equipment = exercise.equipment.length
    ? exercise.equipment.map(equipmentLabel)
    : ['Tanpa alat']
  return [bodyPartLabel(exercise.body_part), ...equipment].join(', ')
}

async function move(index: number) {
  const next = props.days[(index + props.days.length) % props.days.length]
  if (!next) return
  day.value = next.day
  await nextTick()
  tabs.value.find((tab) => tab.getAttribute('aria-selected') === 'true')?.focus()
}
</script>

<style scoped>
.week-plan__tabs {
  display: flex;
  gap: 8px;
}

.week-plan__tab {
  display: grid;
  min-width: 0;
  min-height: 60px;
  flex: 1 1 0;
  align-content: center;
  justify-items: start;
  gap: 2px;
  margin-bottom: 8px;
  padding: 10px 18px;
  border: 0;
  border-radius: var(--radius-control);
  background: var(--tone-low);
  color: var(--on-tone);
  cursor: pointer;
  font-size: var(--text-body);
  font-weight: 500;
  text-align: left;
}

.week-plan__tab strong {
  overflow: hidden;
  max-width: 100%;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The open day grows into the panel below it. */
.week-plan__tab.is-active {
  margin-bottom: 0;
  padding-bottom: 18px;
  border-radius: var(--radius-card) var(--radius-card) 0 0;
  background: var(--tone);
}

.week-plan__panel {
  padding: 32px 36px 40px;
  border-radius: var(--radius-card);
  background: var(--tone);
  color: var(--on-tone);
  box-shadow: var(--shadow-mid);
}

.week-plan__tabs:has(.is-active:first-child) + .week-plan__panel {
  border-top-left-radius: 0;
}

.week-plan__tabs:has(.is-active:last-child) + .week-plan__panel {
  border-top-right-radius: 0;
}

.week-plan__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px 32px;
}

.week-plan__head h2 {
  margin: 0;
  font-size: var(--text-display);
  line-height: 0.92;
  overflow-wrap: anywhere;
}

.week-plan__head p {
  margin: 12px 0 0;
  font-size: var(--text-body-lg);
  font-weight: 500;
}

.week-plan__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.week-plan__list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 40px 28px;
  margin: 36px 0 0;
  padding: 0;
  list-style: none;
}

.week-plan__list li {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.week-plan__figure {
  height: 220px;
}

.week-plan__list h3 {
  margin: 16px 0 0;
  font-size: 1.625rem;
  line-height: 1.02;
  overflow-wrap: anywhere;
}

.week-plan__list p {
  margin: 6px 0 0;
  line-height: 1.35;
}

.week-plan__tools {
  display: flex;
  gap: 8px;
  margin-top: auto;
  padding-top: 14px;
}

@media (min-width: 1100px) {
  .week-plan__list {
    grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .week-plan__tabs {
    gap: 6px;
  }

  .week-plan__tab {
    justify-items: center;
    padding: 8px 4px;
    border-radius: var(--radius-control);
    white-space: nowrap;
  }

  .week-plan__tab.is-active {
    padding-bottom: 16px;
    border-radius: var(--radius-card) var(--radius-card) 0 0;
  }

  .week-plan__tab strong {
    position: absolute;
    overflow: hidden;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
  }

  .week-plan__panel {
    padding: 22px 18px 28px;
  }

  .week-plan__list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 32px 16px;
    margin-top: 26px;
  }

  .week-plan__figure {
    height: 148px;
  }

  /* An odd last exercise takes the whole row, picture beside the name. */
  .week-plan__list li:last-child:nth-child(odd) {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 16px;
  }

  .week-plan__list li:last-child:nth-child(odd) .week-plan__figure {
    grid-row: 1 / 4;
  }

  .week-plan__list h3 {
    font-size: 1.375rem;
  }

  .week-plan__list p {
    font-size: var(--text-small);
  }
}
</style>
