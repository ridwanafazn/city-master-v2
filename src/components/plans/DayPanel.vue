<template>
  <article class="day-panel" :class="[dayTone(day), { 'day-panel--large': large }]">
    <div class="day-panel__copy">
      <h2>
        <RouterLink v-if="to" :to="to" class="day-panel__link">{{ title }}</RouterLink>
        <template v-else>{{ title }}</template>
      </h2>
      <p>{{ meta }}</p>
      <slot />
    </div>
    <ExerciseFigure :src="image" :eager="large" :fallback="false" class="day-panel__figure" />
    <div v-if="$slots.actions" class="day-panel__actions"><slot name="actions" /></div>
  </article>
</template>

<script setup lang="ts">
import ExerciseFigure from './ExerciseFigure.vue'
import { dayTone } from '../../lib/dayTone'

defineProps<{
  day?: number | null
  title: string
  meta: string
  image?: string | null
  to?: string
  large?: boolean
}>()
</script>

<style scoped>
.day-panel {
  position: relative;
  display: flex;
  min-height: 172px;
  flex-direction: column;
  overflow: hidden;
  padding: 20px 22px;
  border-radius: var(--radius-card);
  background: var(--tone-low);
  color: var(--on-tone);
  box-shadow: var(--shadow-low);
}

.day-panel__copy {
  position: relative;
  z-index: 1;
  max-width: 62%;
}

.day-panel h2 {
  margin: 0;
  font-size: 2.375rem;
  overflow-wrap: break-word;
  hyphens: auto;
}

.day-panel p {
  margin: 8px 0 0;
  font-weight: 500;
  line-height: 1.35;
}

.day-panel__link {
  color: inherit;
  text-decoration: none;
}

.day-panel__link::after {
  position: absolute;
  inset: -20px -100vw -100vh -22px;
  content: '';
}

.day-panel__figure {
  position: absolute;
  right: 10px;
  bottom: 8px;
  width: 44%;
  height: calc(100% - 24px);
  max-width: 220px;
  transition: transform var(--motion-slow) var(--ease-entrance);
}

.day-panel:has(.day-panel__link:hover) .day-panel__figure {
  transform: translateY(-6px);
}

.day-panel:has(.day-panel__link:focus-visible) {
  outline: 3px solid var(--color-ink);
  outline-offset: 2px;
}

.day-panel__link:focus-visible {
  outline: none;
}

.day-panel__actions {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
  padding-top: 20px;
}

.day-panel:not(:has(img)) {
  min-height: 0;
}

.day-panel:not(:has(img)) .day-panel__copy {
  max-width: 100%;
}

.day-panel--large,
.day-panel--large:not(:has(img)) {
  min-height: 372px;
}

.day-panel--large {
  background: var(--tone);
  box-shadow: var(--shadow-mid);
}

.day-panel--large .day-panel__copy {
  max-width: 100%;
}

.day-panel--large h2 {
  font-size: var(--text-display);
  line-height: 0.92;
}

.day-panel--large .day-panel__figure {
  right: 8px;
  bottom: 8px;
  width: 56%;
  height: 58%;
  max-width: none;
}

@media (min-width: 768px) {
  .day-panel--large,
  .day-panel--large:not(:has(img)) {
    min-height: 480px;
    padding: 32px 36px;
  }

  .day-panel--large .day-panel__copy {
    max-width: 62%;
  }

  .day-panel--large .day-panel__figure {
    right: 24px;
    width: 46%;
    height: 78%;
  }
}
</style>
