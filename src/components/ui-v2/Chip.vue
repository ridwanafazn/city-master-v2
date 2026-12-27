<script setup lang="ts">
import { IconCheck } from '../../lib/icons'

withDefaults(
  defineProps<{
    selected?: boolean
    disabled?: boolean
  }>(),
  {
    selected: false,
    disabled: false,
  },
)

const emit = defineEmits<{
  toggle: []
}>()
</script>

<template>
  <button
    type="button"
    class="ui-chip"
    :class="{ 'ui-chip--selected': selected }"
    :disabled="disabled"
    :aria-pressed="selected"
    @click="emit('toggle')"
  >
    <IconCheck v-if="selected" :size="20" aria-hidden="true" />
    <slot />
  </button>
</template>

<style scoped>
.ui-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: var(--touch-target);
  padding: 8px 18px;
  border: 0;
  border-radius: var(--radius-control);
  background: var(--color-raised);
  color: var(--color-ink);
  cursor: pointer;
  font-family: var(--font-body);
  font-size: var(--text-body);
  font-weight: 500;
  line-height: 1.2;
  transition:
    background-color var(--motion-fast) var(--ease-exit),
    color var(--motion-fast) var(--ease-exit);
  box-shadow: var(--shadow-edge);
}

.ui-chip:hover:not(:disabled) {
  background: var(--color-raised-hover);
}

.ui-chip--selected {
  background: var(--color-ink);
  color: var(--color-on-ink);
}

.ui-chip--selected:hover:not(:disabled) {
  background: var(--color-ink-hover);
}

.ui-chip:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.ui-chip:focus-visible {
  outline: 3px solid var(--color-ink);
  outline-offset: 2px;
}
</style>
