<script setup lang="ts">
import { computed } from 'vue'

type IconButtonVariant = 'ghost' | 'secondary' | 'solid' | 'danger'
type IconButtonSize = 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    label: string
    variant?: IconButtonVariant
    size?: IconButtonSize
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
  }>(),
  {
    variant: 'ghost',
    size: 'md',
    type: 'button',
    disabled: false,
  },
)

const classes = computed(() => [
  'ui-icon-btn',
  `ui-icon-btn--${props.variant}`,
  `ui-icon-btn--${props.size}`,
])
</script>

<template>
  <button
    :type="type"
    :class="classes"
    :aria-label="label"
    :title="label"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>

<style scoped>
.ui-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--touch-target);
  height: var(--touch-target);
  flex: 0 0 auto;
  border: 0;
  border-radius: 50%;
  cursor: pointer;
  transition:
    background-color var(--motion-fast) var(--ease-exit),
    color var(--motion-fast) var(--ease-exit);
}

.ui-icon-btn:focus-visible {
  outline: 3px solid var(--color-ink);
  outline-offset: 2px;
}

.ui-icon-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.ui-icon-btn--ghost {
  background: transparent;
  color: inherit;
}

.ui-icon-btn--ghost:hover:not(:disabled) {
  background: color-mix(in srgb, currentColor 12%, transparent);
}

.ui-icon-btn--secondary {
  background: var(--color-surface);
  color: var(--color-ink);
}

.ui-icon-btn--secondary:hover:not(:disabled) {
  background: var(--color-line);
}

.ui-icon-btn--solid {
  background: var(--color-ink);
  color: #ffffff;
}

.ui-icon-btn--solid:hover:not(:disabled) {
  background: var(--color-ink-hover);
}

.ui-icon-btn--danger {
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

.ui-icon-btn--danger:hover:not(:disabled) {
  background: var(--color-danger);
  color: #ffffff;
}

.ui-icon-btn--lg {
  width: 56px;
  height: 56px;
}
</style>
