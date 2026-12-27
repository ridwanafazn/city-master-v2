<template>
  <fieldset class="days-picker">
    <legend class="ui-v2-label">Hari latihan per minggu</legend>
    <div class="days-picker__row">
      <label
        v-for="day in AVAILABLE_DAYS_OPTIONS"
        :key="day"
        class="days-picker__day"
        :class="[dayTone(day), { 'is-on': day <= days }]"
      >
        <input v-model="days" type="radio" :name="name" :value="day" :aria-label="`${day} hari`" />
        <span aria-hidden="true">{{ day }}</span>
      </label>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
import { useId } from 'vue'
import { dayTone } from '../../lib/dayTone'
import { AVAILABLE_DAYS_OPTIONS } from '../../lib/planOptions'

const days = defineModel<number>({ required: true })
const name = useId()
</script>

<style scoped>
.days-picker {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.days-picker__row {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
}

.days-picker__day {
  position: relative;
  display: grid;
  height: 88px;
  place-items: center;
  border-radius: var(--radius-control);
  background: var(--color-well);
  color: var(--color-muted);
  cursor: pointer;
  font-family: var(--font-display);
  font-size: 2.75rem;
  font-weight: 700;
  line-height: 1;
  transition: background-color var(--motion-base) var(--ease-exit);
  box-shadow: inset 0 0 0 1px var(--color-edge);
}

.days-picker__day:hover {
  background: var(--color-raised);
}

.days-picker__day.is-on {
  background: var(--tone);
  color: var(--on-tone);
  box-shadow: var(--shadow-low);
}

.days-picker__day input {
  position: absolute;
  opacity: 0;
}

.days-picker__day:has(:focus-visible) {
  outline: 3px solid var(--color-ink);
  outline-offset: 2px;
}
</style>
